export class UserError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UserError';
  }
}

export class PermissionError extends UserError {
  constructor(message) {
    super(message);
    this.name = 'PermissionError';
  }
}
