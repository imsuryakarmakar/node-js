const users = [];

module.exports = class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  saveUser() {
    users.push(this);
  }

  static fetchUsers() {
    return users;
  }
};
