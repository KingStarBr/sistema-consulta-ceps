class AdminSystem {
  constructor(authSystem) {
    this.authSystem = authSystem;
    this.initAdminEvents();
  }

  initAdminEvents() {
    document.getElementById('admin-btn').addEventListener('click', () => {
      if (this.authSystem.isAdmin) this.showAdminPanel();
    });
    document.getElementById('fechar-admin').addEventListener('click', () => {
      document.getElementById('admin-modal').style.display = 'none';
    });
    document.getElementById('adicionar-ip').addEventListener('click', () => {
      this.addNewIP();
    });
  }

  showAdminPanel() {
    this.loadIPsTable();
    document.getElementById('admin-modal').style.display = 'block';
  }

  loadIPsTable() {
    const tbody = document.getElementById('ips-table').querySelector('tbody');
    tbody.innerHTML = '';

    this.authSystem.permissions.admins.forEach(ip => {
      const row = tbody.insertRow();
      row.insertCell(0).textContent = ip;
      row.insertCell(1).textContent = (ip === this.authSystem.permissions.firstAdmin)
        ? 'Admin Principal' : 'Administrador';
      row.insertCell(2).textContent = '-';
      const actionsCell = row.insertCell(3);
      if (ip !== this.authSystem.permissions.firstAdmin) {
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Remover';
        removeBtn.classList.add('action-btn','btn-secondary');
        removeBtn.addEventListener('click', () => this.removeIP(ip));
        actionsCell.appendChild(removeBtn);
      } else {
        actionsCell.textContent = 'Não removível';
      }
    });

    Object.keys(this.authSystem.permissions.users).forEach(ip => {
      const user = this.authSystem.permissions.users[ip];
      const row = tbody.insertRow();
      row.insertCell(0).textContent = ip;
      row.insertCell(1).textContent = 'Usuário';
      row.insertCell(2).textContent = new Date(user.added).toLocaleDateString();
      const actionsCell = row.insertCell(3);

      const makeAdminBtn = document.createElement('button');
      makeAdminBtn.textContent = 'Tornar Admin';
      makeAdminBtn.classList.add('action-btn');
      makeAdminBtn.addEventListener('click', () => this.makeAdmin(ip));

      const removeBtn = document.createElement('button');
      removeBtn.textContent = 'Remover';
      removeBtn.classList.add('action-btn','btn-secondary');
      removeBtn.addEventListener('click', () => this.removeIP(ip));

      actionsCell.appendChild(makeAdminBtn);
      actionsCell.appendChild(removeBtn);
    });
  }

  addNewIP() {
    const ipInput = document.getElementById('novo-ip');
    const accessLevel = document.getElementById('nivel-acesso').value;
    if (!this.validateIP(ipInput.value)) {
      alert('Por favor, insira um IP válido.');
      return;
    }
    this.authSystem.addIP(ipInput.value, accessLevel);
    this.loadIPsTable();
    ipInput.value = '';
  }

  validateIP(ip) {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    return ipRegex.test(ip);
  }

  removeIP(ip) {
    if (confirm(`Remover IP ${ip}?`)) {
      this.authSystem.removeIP(ip);
      this.loadIPsTable();
    }
  }

  makeAdmin(ip) {
    if (confirm(`Tornar IP ${ip} administrador?`)) {
      this.authSystem.addIP(ip, 'admin');
      this.loadIPsTable();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new AdminSystem(authSystem);
});