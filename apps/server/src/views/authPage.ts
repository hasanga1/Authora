// apps/server/src/views/authPage.ts

interface AuthPageProps {
  appName: string;
  clientId: string;
  redirectUri: string;
  codeChallenge?: string;
  state?: string;
  showGoogle: boolean;
  error?: string;
}

export const renderAuthPage = ({
  appName,
  clientId,
  redirectUri,
  codeChallenge,
  state,
  showGoogle,
  error,
}: AuthPageProps) => {
  // Teal Color Palette
  const colors = {
    primary: "#0d9488", // Teal 600
    primaryHover: "#0f766e", // Teal 700
    bg: "#f0fdfa", // Teal 50 (Very light background)
    text: "#111827",
    textMuted: "#6b7280",
    border: "#d1d5db",
    errorBg: "#fef2f2",
    errorText: "#991b1b",
  };

  const hiddenInputs = `
    <input type="hidden" name="client_id" value="${clientId}" />
    <input type="hidden" name="redirect_uri" value="${redirectUri}" />
    <input type="hidden" name="code_challenge" value="${codeChallenge || ""}" />
    <input type="hidden" name="state" value="${state || ""}" />
  `;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Login to ${appName}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
      <style>
        :root {
          --primary: ${colors.primary};
          --primary-hover: ${colors.primaryHover};
          --text-main: ${colors.text};
          --text-muted: ${colors.textMuted};
          --border: ${colors.border};
        }
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body {
          font-family: 'Inter', -apple-system, sans-serif;
          background-color: ${colors.bg};
          background-image: radial-gradient(#ccfbf1 1px, transparent 1px);
          background-size: 20px 20px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          color: var(--text-main);
        }

        .container {
          width: 100%;
          max-width: 400px;
          padding: 20px;
        }

        .card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
          padding: 40px 32px;
          border: 1px solid rgba(13, 148, 136, 0.1); /* Subtle teal border */
        }

        .header {
          text-align: center;
          margin-bottom: 30px;
        }

        .header h1 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #134e4a; /* Dark Teal */
          margin-bottom: 8px;
        }

        .header p {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        /* TABS */
        .tabs {
          display: flex;
          background: #f3f4f6;
          padding: 4px;
          border-radius: 8px;
          margin-bottom: 24px;
        }

        .tab {
          flex: 1;
          text-align: center;
          padding: 8px;
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-muted);
          cursor: pointer;
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        .tab.active {
          background: white;
          color: var(--primary);
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          font-weight: 600;
        }

        /* FORMS */
        .form-group {
          margin-bottom: 16px;
        }

        label {
          display: block;
          font-size: 0.85rem;
          font-weight: 500;
          margin-bottom: 6px;
          color: #374151;
        }

        input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 0.95rem;
          transition: all 0.2s;
          outline: none;
        }

        input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15);
        }

        .row {
          display: flex;
          gap: 12px;
        }

        .btn {
          width: 100%;
          padding: 12px;
          background: var(--primary);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: background 0.2s;
          margin-top: 10px;
        }

        .btn:hover {
          background: var(--primary-hover);
        }

        .divider {
          display: flex;
          align-items: center;
          margin: 24px 0;
          color: var(--text-muted);
          font-size: 0.8rem;
        }

        .divider::before, .divider::after {
          content: "";
          flex: 1;
          border-bottom: 1px solid #e5e7eb;
        }

        .divider span {
          padding: 0 10px;
        }

        .social-btn {
          width: 100%;
          background: white;
          border: 1px solid var(--border);
          color: var(--text-main);
          padding: 10px;
          border-radius: 8px;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .social-btn:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .hidden { display: none; }

        .footer {
          margin-top: 30px;
          text-align: center;
          font-size: 0.75rem;
          color: #9ca3af;
        }
        
        .footer strong {
          color: var(--primary);
        }

        .error-box {
          background: ${colors.errorBg};
          color: ${colors.errorText};
          padding: 10px;
          border-radius: 6px;
          font-size: 0.9rem;
          margin-bottom: 16px;
          text-align: center;
          border: 1px solid #fecaca;
        }
      </style>
    </head>
    <body>
      <div class="container">
        
        <div class="card">
          <div class="header">
            <h1>${appName}</h1>
            <p>Secure login via OIDC</p>
          </div>

          ${error ? `<div class="error-box">${error}</div>` : ""}

          <div class="tabs">
            <div id="tab-login" class="tab active" onclick="switchTab('login')">Sign In</div>
            <div id="tab-signup" class="tab" onclick="switchTab('signup')">Sign Up</div>
          </div>

          <div id="login-form">
            ${
              showGoogle
                ? `
              <form action="/oauth/google" method="GET">
                ${hiddenInputs}
                <button type="submit" class="social-btn">
                  <img src="https://authjs.dev/img/providers/google.svg" width="18" height="18" alt="Google" />
                  Continue with Google
                </button>
              </form>
              <div class="divider"><span>OR</span></div>
            `
                : ""
            }

            <form action="/login" method="POST">
              ${hiddenInputs}
              
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" name="email" placeholder="you@example.com" required />
              </div>

              <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" placeholder="••••••••" required />
              </div>

              <button type="submit" class="btn">Sign In</button>
            </form>
          </div>

          <div id="signup-form" class="hidden">
            <form action="/signup" method="POST">
              ${hiddenInputs}

              <div class="form-group">
                <label>Email Address</label>
                <input type="email" name="email" placeholder="you@example.com" required />
              </div>

              <div class="row">
                <div class="form-group" style="flex:1">
                  <label>First Name</label>
                  <input type="text" name="firstName" required />
                </div>
                <div class="form-group" style="flex:1">
                  <label>Last Name</label>
                  <input type="text" name="lastName" required />
                </div>
              </div>

              <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" placeholder="Create a strong password" required />
              </div>

              <button type="submit" class="btn">Create Account</button>
            </form>
          </div>
        </div>

        <div class="footer">
          Powered by <strong>Authora</strong>
        </div>

      </div>

      <script>
        function switchTab(tab) {
          // Toggle Active Class
          document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
          document.getElementById('tab-' + tab).classList.add('active');
          
          // Toggle Forms
          if (tab === 'login') {
            document.getElementById('login-form').classList.remove('hidden');
            document.getElementById('signup-form').classList.add('hidden');
          } else {
            document.getElementById('login-form').classList.add('hidden');
            document.getElementById('signup-form').classList.remove('hidden');
          }
        }
      </script>
    </body>
    </html>
  `;
};
