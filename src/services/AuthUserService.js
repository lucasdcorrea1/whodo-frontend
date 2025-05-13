class AuthUserService {
  static getRoleList() {
    const user = JSON.parse(localStorage.getItem('user'));
    return user && Array.isArray(user.roles) ? user.roles.map(role => role.name) : [];
  }

  static getUserId() {
    const user = JSON.parse(localStorage.getItem('user'));
    return user?.id || null;
  }
}

export default AuthUserService;