// Lógica principal da aplicação
class CepConsultationSystem {
    constructor() {
        this.results = [];
        this.initEvents();
    }

    // Inicializar eventos
    initEvents() {
        // Consultar endereços
        document.getElementById('consultar-btn').addEventListener('click', () => {
            this.consultarEnderecos();
        });
        
        // Exportar resultados
        document.getElementById('export-txt').addEventListener('click', () => {
            this.exportResults('txt');
        });
        
        document.getElementById('export-xls').addEventListener('click', () => {
            this.exportResults('xls');
        });
        
        // Limpar resultados
        document.getElementById('limpar-btn').addEventListener('click', () => {
            this.limparResultados();
        });
    }

    // Consultar endereços/CEPs
    async consultarEnderecos() {
        const input = document.getElementById('enderecos-input').value;
        if (!input.trim()) {
            alert('Por favor, insira pelo menos um endereço ou CEP.');
            return;
        }
        
        const lines = input.split('\n').filter(line => line.trim());
        this.results = [];
        
        // Mostrar loading
        const tbody = document.getElementById('results-table').querySelector('tbody');
        tbody.innerHTML = '<tr><td colspan="5">Consultando...</td></tr>';
        
        for (const line of lines) {
            try {
                const result = await this.consultar(line.trim());
                this.results.push(result);
            } catch (error) {
                console.error('Erro ao consultar:', line, error);
                this.results.push({
                    cep: 'N/A',
                    endereco: line,
                    bairro: 'Erro na consulta',
                    municipio: 'N/A',
                    estado: 'N/A'
                });
            }
        }
        
        this.mostrarResultados();
    }

    // Consultar um endereço/CEP individual
    async consultar(query) {
        // Verificar se é CEP (apenas números)
        if (/^\d+$/.test(query)) {
            return this.consultarCEP(query);
        } else {
            return this.consultarEndereco(query);
        }
    }

    // Consultar por CEP
    async consultarCEP(cep) {
        // Formatar CEP (adicionar hífen se necessário)
        const formattedCep = cep.length === 8 ? `${cep.slice(0, 5)}-${cep.slice(5)}` : cep;
        
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();
            
            if (data.erro) {
                throw new Error('CEP não encontrado');
            }
            
            return {
                cep: formattedCep,
                endereco: data.logradouro || 'N/A',
                bairro: data.bairro || 'N/A',
                municipio: data.localidade,
                estado: data.uf
            };
        } catch (error) {
            console.error('Erro ao consultar CEP:', error);
            return {
                cep: formattedCep,
                endereco: 'Erro na consulta',
                bairro: 'N/A',
                municipio: 'N/A',
                estado: 'N/A'
            };
        }
    }

    // Consultar por endereço
    async consultarEndereco(endereco) {
        try {
            // Esta API pode variar - você pode precisar de uma chave API
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endereco)}&countrycodes=br&limit=1`);
            const data = await response.json();
            
            if (data.length === 0) {
                throw new Error('Endereço não encontrado');
            }
            
            // Obter CEP através de outra consulta se necessário
            let cep = 'N/A';
            if (data[0].display_name.includes('Brasil')) {
                // Tentar extrair CEP do endereço ou fazer outra consulta
                // Esta parte pode precisar de ajustes dependendo da API usada
            }
            
            return {
                cep: cep,
                endereco: endereco,
                bairro: this.extractBairro(data[0].display_name),
                municipio: this.extractMunicipio(data[0].display_name),
                estado: this.extractEstado(data[0].display_name)
            };
        } catch (error) {
            console.error('Erro ao consultar endereço:', error);
            return {
                cep: 'N/A',
                endereco: endereco,
                bairro: 'Erro na consulta',
                municipio: 'N/A',
                estado: 'N/A'
            };
        }
    }

    // Funções auxiliares para extrair informações do endereço
    extractBairro(displayName) {
        const parts = displayName.split(',');
        return parts.length > 2 ? parts[parts.length - 3].trim() : 'N/A';
    }

    extractMunicipio(displayName) {
        const parts = displayName.split(',');
        return parts.length > 1 ? parts[parts.length - 2].trim() : 'N/A';
    }

    extractEstado(displayName) {
        const parts = displayName.split(',');
        return parts.length > 0 ? parts[parts.length - 1].trim() : 'N/A';
    }

    // Mostrar resultados na tabela
    mostrarResultados() {
        const tbody = document.getElementById('results-table').querySelector('tbody');
        tbody.innerHTML = '';
        
        this.results.forEach(result => {
            const row = tbody.insertRow();
            row.insertCell(0).textContent = result.cep;
            row.insertCell(1).textContent = result.endereco;
            row.insertCell(2).textContent = result.bairro;
            row.insertCell(3).textContent = result.municipio;
            row.insertCell(4).textContent = result.estado;
        });
    }

    // Exportar resultados
    exportResults(format) {
        if (this.results.length === 0) {
            alert('Nenhum resultado para exportar.');
            return;
        }
        
        if (format === 'txt') {
            this.exportTXT();
        } else if (format === 'xls') {
            this.exportXLS();
        }
    }

    // Exportar para TXT
    exportTXT() {
        let content = 'CEP\tEndereço\tBairro\tMunicípio\tEstado\n';
        
        this.results.forEach(result => {
            content += `${result.cep}\t${result.endereco}\t${result.bairro}\t${result.municipio}\t${result.estado}\n`;
        });
        
        this.downloadFile(content, 'resultados.txt', 'text/plain');
    }

    // Exportar para XLS
    exportXLS() {
        const worksheet = XLSX.utils.json_to_sheet(this.results);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Resultados');
        XLSX.writeFile(workbook, 'resultados.xlsx');
    }

    // Download de arquivo
    downloadFile(content, fileName, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Limpar resultados
    limparResultados() {
        document.getElementById('enderecos-input').value = '';
        document.getElementById('results-table').querySelector('tbody').innerHTML = '';
        this.results = [];
    }
}

// Inicializar sistema quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const cepSystem = new CepConsultationSystem();
});