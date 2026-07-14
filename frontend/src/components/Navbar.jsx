export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar__brand">
        <span className="navbar__mark">DF</span>
        <span>DeskFlow</span>
      </div>
      <div className="navbar__right">
        {user && (
          <>
            <span className={`role-badge ${user.role === 'Admin' ? 'role-badge--admin' : ''}`}>
              {user.role} · {user.name}
            </span>
            <button className="link-button" onClick={onLogout}>
              Log out
            </button>
          </>
        )}
      </div>
    </header>
  );
}
