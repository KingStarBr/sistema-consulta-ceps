// Sistema de autenticação e permissões
class AuthSystem {
  constructor() {
    this.userIP = '';
    this.permissions = this.loadPermissions();
    this.isAdmin = false;
  }

  async getUserIP() {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      this.userIP = data.ip;
    } catch (e) {
      this.userIP = '127.0.0.1'; // fallback
    }
    document.getElementById('user-ip').textContent = `IP: ${this.userIP}`;
    document.getElementById('login-ip').textContent = this.userIP;
    return this.userIP;
  }

  loadPermissions() {
    const stored = localStorage.getItem('cepSystemPermissions');
    if (stored) return JSON.parse(stored);
    return { users: {}, admins: [], firstAdmin: null };
  }

  savePermissions() {
    localStorage.setItem('cepSystemPermissions', JSON.stringify(this.permissions));
  }

  async checkFirstAccess() {
    if (!localStorage.getItem('cepSystemInitialized')) {
      this.permissions.firstAdmin = this.userIP;
      this.permissions.admins.push(this.userIP);
      this.savePermissions();
      localStorage.setItem('cepSystemInitialized', 'true');
      alert("Você é o primeiro acesso e foi definido como ADMIN PRINCIPAL.");
    }
  }

  checkAccess() {
    if (this.permissions.admins.includes(this.userIP)) {
      this.isAdmin = true;
      document.getElementById('admin-btn').style.display = 'block';
      document.getElementById('user-status').textContent = 'Administrador';
      document.getElementById('user-status').classList.add('admin-badge');
      return true;
    }
    if (this.userIP in this.permissions.users) {
      document.getElementById('user-status').textContent = 'Usuário';
      document.getElementById('user-status').classList.remove('admin-badge');
      return true;
    }
    this.showLoginModal();
    return false;
  }

  showLoginModal() {
    document.getElementById('login-modal').style.display = 'block';
  }

  addIP(ip, accessLevel) {
    if (accessLevel === 'admin') {
      if (!this.permissions.admins.includes(ip)) {
        this.permissions.admins.push(ip);
      }
      delete this.permissions.users[ip];
    } else {
      this.permissions.users[ip] = {
        access: 'user',
        added: new Date().toISOString()
      };
      this.permissions.admins = this.permissions.admins.filter(a => a !== ip);
    }
    this.savePermissions();
  }

  removeIP(ip) {
    if (ip === this.permissions.firstAdmin) return; // não remove admin principal
    this.permissions.admins = this.permissions.admins.filter(a => a !== ip);
    delete this.permissions.users[ip];
    this.savePermissions();
  }

  logout() {
    this.isAdmin = false;
    document.getElementById('admin-btn').style.display = 'none';
    document.getElementById('user-status').textContent = 'Usuário';
    document.getElementById('user-status').classList.remove('admin-badge');
    this.showLoginModal();
  }
}

const authSystem = new AuthSystem();

document.addEventListener('DOMContentLoaded', async () => {
  await authSystem.getUserIP();
  await authSystem.checkFirstAccess();

  if (authSystem.checkAccess()) {
    document.getElementById('login-modal').style.display = 'none';
  }

  document.getElementById('fechar-login').addEventListener('click', () => {
    document.getElementById('login-modal').style.display = 'none';
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    authSystem.logout();
  });
});