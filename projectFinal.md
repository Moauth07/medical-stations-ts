# Medical Stations - Final Project Specification

## 0) Purpose
This document is the single source of truth for rebuilding the project. It defines the workflow, permissions, data model, and reliability guarantees. Any feature not listed here is out of scope for the MVP.

## 1) Product Definition
An event-scoped, multi-device, real-time workflow app for diabetes screening. Beneficiaries move through Stage 1 -> Stage 2 -> Stage 3 -> (optional) Stage 4.

**Hard Constraints:**
- **Single Active Event**: Only one event can be `active` at a time.
- **National ID Mandatory**: Primary key for uniqueness checks (warn on duplicate).
- **Sequential Waiting Number**: `001`..`999` (unique per event, atomic increment).
- **Real-time Sync**: No manual refresh required on any device.
- **Operational Queue**: Not a clinical priority queue; purely stage-based eligibility.
- **Strict Data Consistency**: Transitions are one-way; concurrent edits must be handled via transactions/locks.

## 2) App Split (Two Worlds)

### 2.1 Main App (Operators)
- **Entry**: `/login`
- **Behavior**: Users see **only** the stages they are authorized for (`allowedStages`).
- **Routes**:
    - `/login`
    - `/stage/1` (Registration)
    - `/stage/2` (RGT)
    - `/stage/3` (HbA1c)
    - `/stage/4` (Consultation)

### 2.2 Admin App (Control & Monitoring)
- **Entry**: `/admin`
- **Behavior**: Full system visibility and control. Segregated by capabilities.
- **Routes**:
    - `/admin` (Dashboard: Stats & Event Control)
    - `/admin/users` (User Management: Create/Edit/Disable)

## 3) Access Model (RBAC)
Roles are defined by granular **capabilities** and **allowed stages** stored in `users/{uid}`.

### 3.1 Stage Access
- `allowedStages: number[]` (e.g., `[1]`, `[3, 4]`).
- Controls visibility of `/stage/:id` routes.
- Enforced by Firestore Security Rules (users can only write to stages they own).

### 3.2 Capabilities
- `manage_events`: Create, close, and reset events. (Admin)
- `export_data`: Download full Excel reports. (Admin)
- `manage_users`: Create users, set roles, disable accounts. (Admin)
- `monitor_event`: View live dashboards (read-only). (Supervisor)
- `edit_records`: Ability to correct data entries (requires audit reason).

## 4) Event Model
- **Statuses**: `active` | `closed`.
- **Active**: New registrations (Stage 1) allowed.
- **Closed**: Registrations blocked; existing beneficiaries can still be processed.
- **Reset**: A destructive action clearing data (see Section 12).

## 5) Waiting Number System
- **Format**: `001`, `002`, ..., `999`.
- **Generation**: Atomic transaction on `events/{eventId}/counters/waitingNumber`.
- **Limit**: Hard stop at 999.
- **Display**: The Stage 1 submission API **MUST** return the generated number to the frontend for immediate, large display.

## 6) Beneficiary Workflow (State Machine)

### 6.1 Status Flow
1. `registered` (Ready for Stage 2)
2. `rgt_done` (Ready for Stage 3)
3. `hba1c_done` (Ready for Stage 4) **OR** `hba1c_not_needed` (Journey End)
4. `doctor_done` (Journey End)

### 6.2 Queues
- **Stage 2 Queue**: Shows `registered`.
- **Stage 3 Queue**: Shows `rgt_done`.
- **Stage 4 Queue**: Shows `hba1c_done`.

## 7) Stage Specifications

### 7.1 Stage 1 - Registration
- **Input**: Full Name, National ID (mandatory), Phone, Age.
- **Output**: Generates Waiting Number.
- **Validation**: National ID uniqueness check (warns operator).
- **System**: Sets `stage1At`, `stage1ByUid`.

### 7.2 Stage 2 - Random Glucose Test (RGT)
- **Input**: `rgt_mgdl` (number).
- **Prerequisite**: Status must be `registered`.
- **System**: Sets `stage2At`, `stage2ByUid`, updates status to `rgt_done`.

### 7.3 Stage 3 - HbA1c Triage
- **Input**: Decision (`needed`: boolean).
    - If `false`: Status -> `hba1c_not_needed` (End).
    - If `true`: Input `hba1c_percent` (number) -> Status `hba1c_done` (Next: Stage 4).
- **Prerequisite**: Status must be `rgt_done`.
- **System**: Sets `stage3At`, `stage3ByUid`.

### 7.4 Stage 4 - Consultation
- **Input**: `consultationNotes` (text).
- **Prerequisite**: Status must be `hba1c_done`.
- **System**: Sets `stage4At`, `stage4ByUid`, updates status to `doctor_done`.

## 8) Real-time Sync & Locking
- **Claim System**: To prevent collision, a user "claims" a record when opening it.
    - `claim: { stage: number, claimedByUid: string, claimedAt: Timestamp }`.
    - **TTL**: 5 minutes (auto-release).
    - **UI**: Locked records show "Being processed by X".
- **Guarded Updates**: API must check `current_status == expected_prev_status` before writing.

## 9) Monitoring (Supervisor)
- **Dashboard**: Live counters for each status.
- **Queues**: Read-only view of all stage queues.
- **Activity**: See who is currently processing which number.

## 10) Audit Trail
Every transition saves the operator's identity (`uid`, `email`) and timestamp (`At`).
- Edits to existing records require `edit_records` capability and logging `lastEditReason`.

## 11) Data Export (Admin)
- **Format**: CSV or Excel.
- **Scope**: All beneficiaries in the event.
- **Derived Column**: `Final Outcome`
    - IF `status == 'doctor_done'` -> "Completed (Consultation)"
    - IF `status == 'hba1c_not_needed'` -> "Completed (Screening)"
    - ELSE -> "In Progress / Drop-off"
- **Columns**: Waiting No, Name, National ID, Age, Phone, RGT, HbA1c %, Notes, Status, Final Outcome, Stage 1 Operator, Stage 4 Operator.

## 12) Reset & Cleanup
Located in a "Danger Zone" in Admin.

### 12.1 Event Reset
- **Action**: Deletes all `beneficiaries` and resets `counters` for the *current* event.
- **Use Case**: End of day / Start of new event.
- **Safety**: Requires confirmation "Type 'DELETE' to confirm".

### 12.2 Season Reset (Full Wipe)
- **Action**: 
    1. Performs Event Reset.
    2. Sets `active = false` for all users (except Admins).
- **Use Case**: End of volunteering season; invalidates old staff access.

## 13) Data Model (Firestore)

### `/users/{uid}`
```typescript
{
  email: string;
  allowedStages: number[]; // [1, 2, 3, 4]
  capabilities: string[]; // ['manage_events', 'monitor_event']
  active: boolean;
}
```

### `/events/{eventId}`
```typescript
{
  name: string;
  status: 'active' | 'closed';
  date: string;
}
```

### `/events/{eventId}/beneficiaries/{docId}`
```typescript
{
  waitingNumber: number; // Indexed, Unique
  status: 'registered' | 'rgt_done' | 'hba1c_done' | 'hba1c_not_needed' | 'doctor_done';
  
  // Stage 1
  fullName: string;
  nationalId: string;
  stage1ByUid: string;
  
  // Stage 2
  rgt_mgdl?: number;
  stage2ByUid?: string;
  
  // Stage 3
  hba1cNeeded?: boolean;
  hba1c_percent?: number;
  stage3ByUid?: string;
  
  // Stage 4
  consultationNotes?: string;
  stage4ByUid?: string;
  
  // Lock
  claim?: { claimedByUid: string; claimedAt: Timestamp };
}
```

## 14) Security Rules (Enforcement)
- **Auth**: `request.auth != null`.
- **Write Validation**:
    - Stage 1: `request.resource.data.waitingNumber == resource.data.waitingNumber` (Immutable after create).
    - Stage 2 Update: User must have `2` in `allowedStages`. Data must only change `rgt_mgdl` and `status`.
    - Stage 3 Update: User must have `3` in `allowedStages`.
    - Stage 4 Update: User must have `4` in `allowedStages`.
- **User Management**: Only admins with `manage_users` can write to `/users`.