# EagleEye Full API Test Script - PowerShell Compatible
$BASE = "http://localhost:4000/api"

Write-Host "`n--- AUTH TESTS ---" -ForegroundColor Cyan

# 1. Register Student
Write-Host "[1] Registering student..." -ForegroundColor Yellow
$regBody = @{ role="student"; name="Test Student"; email="test99@example.com"; password="test1234"; rollNumber="CS099"; section="A"; branch="CSE"; year=3 } | ConvertTo-Json
try {
  $reg = Invoke-RestMethod -Uri "$BASE/auth/register" -Method POST -ContentType "application/json" -Body $regBody
  Write-Host "Registered OK" -ForegroundColor Green
} catch {
  Write-Host "Already exists - skipping" -ForegroundColor Gray
}

# 2. Login Student
Write-Host "[2] Login student..." -ForegroundColor Yellow
$loginBody = @{ email="test99@example.com"; password="test1234"; role="student" } | ConvertTo-Json
$studentRes = Invoke-RestMethod -Uri "$BASE/auth/login" -Method POST -ContentType "application/json" -Body $loginBody
$studentRes | ConvertTo-Json
$STUDENT_TOKEN = $studentRes.token
$STUDENT_ID = $studentRes.user.id
Write-Host "Student token OK: $($STUDENT_TOKEN.Substring(0,20))..." -ForegroundColor Green
Write-Host "Student ID: $STUDENT_ID" -ForegroundColor Green

# 3. Login Faculty
Write-Host "[3] Login faculty..." -ForegroundColor Yellow
$facBody = @{ email="faculty1@university.edu"; password="faculty123"; role="faculty" } | ConvertTo-Json
$facRes = Invoke-RestMethod -Uri "$BASE/auth/login" -Method POST -ContentType "application/json" -Body $facBody
$FACULTY_TOKEN = $facRes.token
Write-Host "Faculty token OK: $($FACULTY_TOKEN.Substring(0,20))..." -ForegroundColor Green

Write-Host "`n--- ADMIN TESTS ---" -ForegroundColor Cyan

# 4. Create Class Section
Write-Host "[4] Create class section..." -ForegroundColor Yellow
$classBody = @{ name="CSE-3A-TEST"; section="A"; subject="Data Structures"; branch="CSE"; year=3; room="301" } | ConvertTo-Json
try {
  $classRes = Invoke-RestMethod -Uri "$BASE/admin/class-sections" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $FACULTY_TOKEN"} -Body $classBody
  $CLASS_ID = $classRes._id
  Write-Host "Class ID: $CLASS_ID" -ForegroundColor Green
} catch {
  Write-Host "Class exists - fetching list..." -ForegroundColor Gray
  $classList = Invoke-RestMethod -Uri "$BASE/admin/class-sections" -Headers @{Authorization="Bearer $FACULTY_TOKEN"}
  $CLASS_ID = ($classList | Where-Object { $_.name -eq "CSE-3A-TEST" })._id
  Write-Host "Class ID: $CLASS_ID" -ForegroundColor Green
}

Write-Host "`n--- ATTENDANCE TESTS ---" -ForegroundColor Cyan

# 5. Start Session
Write-Host "[5] Start attendance session..." -ForegroundColor Yellow
$sessBody = @{ classSectionId=$CLASS_ID } | ConvertTo-Json
$sessRes = Invoke-RestMethod -Uri "$BASE/attendance/sessions/start" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $FACULTY_TOKEN"} -Body $sessBody
$SESSION_ID = $sessRes._id
Write-Host "Session ID: $SESSION_ID" -ForegroundColor Green

# 6. Mark Attendance
Write-Host "[6] Mark attendance..." -ForegroundColor Yellow
$markBody = @{ sessionId=$SESSION_ID; studentId=$STUDENT_ID; source="manual" } | ConvertTo-Json
$markRes = Invoke-RestMethod -Uri "$BASE/attendance/mark" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $STUDENT_TOKEN"} -Body $markBody
Write-Host "Marked: $($markRes.status)" -ForegroundColor Green

# 7. Get Session Stats
Write-Host "[7] Get session stats..." -ForegroundColor Yellow
$statsRes = Invoke-RestMethod -Uri "$BASE/attendance/sessions/$SESSION_ID" -Headers @{Authorization="Bearer $FACULTY_TOKEN"}
Write-Host "Present: $($statsRes.stats.present) / Total: $($statsRes.stats.total)" -ForegroundColor Green

Write-Host "`n--- PROCTOR TESTS ---" -ForegroundColor Cyan

# 8. Start Proctor Session
Write-Host "[8] Start proctor session..." -ForegroundColor Yellow
$proctorBody = @{ examName="DS End Sem"; subjectId="DS101"; room="301"; durationMinutes=180 } | ConvertTo-Json
$proctorRes = Invoke-RestMethod -Uri "$BASE/proctor/session/start" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $FACULTY_TOKEN"} -Body $proctorBody
$PROCTOR_ID = $proctorRes._id
Write-Host "Proctor Session ID: $PROCTOR_ID" -ForegroundColor Green

# 9. Log Alert
Write-Host "[9] Log violation alert..." -ForegroundColor Yellow
$alertBody = @{ proctoringSessionId=$PROCTOR_ID; studentId=$STUDENT_ID; violationType="phone"; severity="high" } | ConvertTo-Json
$alertRes = Invoke-RestMethod -Uri "$BASE/proctor/alert" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $FACULTY_TOKEN"} -Body $alertBody
Write-Host "Alert: $($alertRes.violationType) - $($alertRes.severity)" -ForegroundColor Green

# 10. Get Active Proctor Sessions
Write-Host "[10] Get active proctor sessions..." -ForegroundColor Yellow
$activeRes = Invoke-RestMethod -Uri "$BASE/proctor/sessions/active" -Headers @{Authorization="Bearer $FACULTY_TOKEN"}
Write-Host "Active sessions: $($activeRes.Count)" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "ALL TESTS COMPLETE" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "Student ID : $STUDENT_ID"
Write-Host "Class ID   : $CLASS_ID"
Write-Host "Session ID : $SESSION_ID"
Write-Host "Proctor ID : $PROCTOR_ID"
