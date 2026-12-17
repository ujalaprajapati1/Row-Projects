<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Super Admin Setup | MKB Library</title>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/auth.css">
</head>
<body class="auth-body">
    <div class="auth-container">
        <div class="auth-card">
            <div class="auth-header">
                <h2>Initialize Super Admin</h2>
                <p>Use this page once to set up the root administrator account. Delete this file afterwards for security.</p>
            </div>
            <form id="setupForm" class="auth-form">
                <div class="form-group">
                    <label class="form-label">Admin Name</label>
                    <input type="text" id="adminName" class="form-control" placeholder="e.g. System Admin" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Admin Email</label>
                    <input type="email" id="adminEmail" class="form-control" placeholder="admin@mkblibrary.com" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Admin Password</label>
                    <input type="password" id="adminPassword" class="form-control" placeholder="Min 6 characters" required>
                </div>
                                 
                <div id="setupError" class="auth-error" style="display: none;"></div>
                <div id="setupSuccess" class="auth-error" style="display: none; background: rgba(40,167,69,0.1); color: #28a745; border-color: rgba(40,167,69,0.3);"></div>
                <button type="submit" class="btn btn-primary btn-block" id="setupBtn">Create Super Admin</button>
            </form>
            <div class="auth-footer">
                <a href="login.html" class="back-link">Go to Login</a>
            </div>
        </div>
    </div>
         
    <script type="module" src="js/setup.js"></script>
</body>
</html>