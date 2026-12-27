import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

const PIXELS = [
  1, 0, 0, 1, 1, 0, 0, 1,
  0, 1, 0, 1, 1, 0, 1, 0,
  0, 0, 1, 1, 1, 1, 0, 0,
  1, 1, 1, 0, 0, 1, 1, 1,
  1, 1, 1, 0, 0, 1, 1, 1,
  0, 0, 1, 1, 1, 1, 0, 0,
  0, 1, 0, 1, 1, 0, 1, 0,
  1, 0, 0, 1, 1, 0, 0, 1,
];

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <div className="auth-panel">
          <div className="auth-panel-top">
            <p className="auth-panel-label">PixelMart</p>
            <h1 className="auth-panel-title">Digital goods, made to be found.</h1>
            <p className="auth-panel-text">
              A marketplace where independent creators sell digital products and
              buyers get what they need in a few clicks.
            </p>
          </div>

          <div className="auth-panel-footer">
            <ul className="auth-panel-list" aria-label="Marketplace highlights">
              <li>Digital products from independent creators</li>
              <li>Buy once, download from your account</li>
              <li>Built for creators and buyers</li>
            </ul>
            <div className="pixel-grid" aria-hidden="true">
              {PIXELS.map((filled, index) => (
                <span
                  key={index}
                  className={filled ? "is-filled" : "is-empty"}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-wrap">
            <div className="auth-form-header">
              <h2 className="auth-title">{title}</h2>
              <p className="auth-subtitle">{subtitle}</p>
            </div>
            {children}
            <div className="auth-footer">{footer}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
