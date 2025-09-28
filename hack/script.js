const NossaSafraApp = {
    dados: {
        produtos: [
            {
                id: 1,
                tipo: "Açaí",
                imagem: "./images/acai.jpeg",
                quantidade: 200,
                colheita: "2025-10-10",
                entrega: "2025-10-12",
                armazenamento: "Refrigerado",
                observacoes: "Açaí fresco, colhido em Igarapé-Miri"
            },
            {
                id: 2,
                tipo: "Jambu",
                imagem: "images/jambu.jpeg",
                quantidade: 80,
                colheita: "2025-10-09",
                entrega: "2025-10-11",
                armazenamento: "Ambiente",
                observacoes: "Jambu de Castanhal"
            }
        ],
        produtosMercado: [
            {
                id: 1,
                tipo: "Açaí",
                imagem: "images/acai.jpeg",
                quantidade: 100,
                preco: 25.00,
                frete: 10.00,
                localizacao: "Igarapé-Miri",
                produtor: "Sítio Bom Futuro"
            },
            {
                id: 2,
                tipo: "Jambu",
                imagem: "images/jambu.jpeg",
                quantidade: 50,
                preco: 8.00,
                frete: 7.00,
                localizacao: "Castanhal",
                produtor: "Chácara Verde Norte"
            },
            {
                id: 3,
                tipo: "Cupuaçu",
                imagem: "images/cupuacu.jpeg",
                quantidade: 30,
                preco: 15.00,
                frete: 12.00,
                localizacao: "Santa Izabel",
                produtor: "Fazenda Cupuaçu Bom"
            }
        ],
        entregas: [
            {
                id: 1,
                produto: "Açaí",
                quantidade: 100,
                produtor: "Sítio Bom Futuro",
                previsao: "2025-10-12",
                status: "transporte"
            }
        ]
    },

    editandoId: null,

    init() {
        this.cacheDom();
        this.bindEvents();
        this.renderEstoqueIlustrado();
        this.carregarProdutosMercado();
        this.carregarEntregas();
    },

    cacheDom() {
        this.navLinks = document.querySelectorAll('.nav-link');
        this.sections = document.querySelectorAll('.section');
        this.abrirFormProduto = document.getElementById('abrir-form-produto');
        this.modalProduto = document.getElementById('modal-produto');
        this.fecharModalProduto = document.getElementById('fechar-modal-produto');
        this.tipoProduto = document.getElementById('tipo-produto');
        this.quantidadeProduto = document.getElementById('quantidade-produto');
        this.colheitaProduto = document.getElementById('colheita-produto');
        this.entregaProduto = document.getElementById('entrega-produto');
        this.armazenamentoProduto = document.getElementById('armazenamento-produto');
        this.observacoesProduto = document.getElementById('observacoes-produto');
        this.btnCadastrarProduto = document.getElementById('cadastrar-produto');
        this.tituloModalProduto = document.getElementById('titulo-modal-produto');
        this.buscaEstoque = document.getElementById('busca-estoque');
        this.estoqueIlustrado = document.getElementById('estoque-ilustrado');
        this.filtroProduto = document.getElementById('filtro-produto');
        this.filtroCidade = document.getElementById('filtro-cidade');
        this.btnBuscarProdutores = document.getElementById('buscar-produtores');
        this.listaProdutosMercado = document.getElementById('produtos-mercado');
        this.listaEntregas = document.getElementById('lista-entregas');
    },

    bindEvents() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e, link));
        });
        this.abrirFormProduto.addEventListener('click', () => this.abrirModalProduto());
        this.fecharModalProduto.addEventListener('click', () => this.fecharModalProdutoFunc());
        window.addEventListener('click', (e) => {
            if (e.target === this.modalProduto) this.fecharModalProdutoFunc();
        });
        this.btnCadastrarProduto.addEventListener('click', () => this.salvarProduto());
        this.buscaEstoque.addEventListener('input', () => this.renderEstoqueIlustrado());
        this.btnBuscarProdutores.addEventListener('click', () => this.carregarProdutosMercado());
    },

    handleNavClick(e, link) {
        e.preventDefault();
        const target = link.getAttribute('data-target');
        this.navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        this.sections.forEach(section => {
            section.classList.toggle('active-section', section.id === target);
        });
        if (target === 'produtor') this.renderEstoqueIlustrado();
        if (target === 'comerciante') this.carregarProdutosMercado();
        if (target === 'acompanhamento') this.carregarEntregas();
    },

    renderEstoqueIlustrado() {
        const busca = this.buscaEstoque.value.toLowerCase();
        this.estoqueIlustrado.innerHTML = '';
        this.dados.produtos
            .filter(produto =>
                produto.tipo.toLowerCase().includes(busca) ||
                (produto.observacoes && produto.observacoes.toLowerCase().includes(busca))
            )
            .forEach(produto => {
                const card = document.createElement('div');
                card.className = 'estoque-card';
                // Usa a imagem do próprio produto, se existir, senão tenta gerar pelo nome
                const imgSrc = produto.imagem ? produto.imagem : `images/${this.slug(produto.tipo)}.png`;
                card.innerHTML = `
                    <img src="${imgSrc}" alt="${produto.tipo}">
                    <h4>${produto.tipo}</h4>
                    <div class="estoque-info">
                        <div><strong>Quantidade:</strong> ${produto.quantidade}</div>
                        <div><strong>Colheita:</strong> ${this.formatarData(produto.colheita)}</div>
                        <div><strong>Entrega:</strong> ${this.formatarData(produto.entrega)}</div>
                        <div><strong>Armazenamento:</strong> ${produto.armazenamento}</div>
                        ${produto.observacoes ? `<div><strong>Obs:</strong> ${produto.observacoes}</div>` : ''}
                    </div>
                    <div class="estoque-actions">
                        <button class="editar" onclick="NossaSafraApp.editarProduto(${produto.id})">Editar</button>
                        <button class="remover" onclick="NossaSafraApp.removerProduto(${produto.id})">Remover</button>
                    </div>
                `;
                this.estoqueIlustrado.appendChild(card);
            });
    },

    slug(str) {
        return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, '');
    },

    abrirModalProduto() {
        this.editandoId = null;
        this.tituloModalProduto.textContent = "Adicionar Produto ao Estoque";
        this.tipoProduto.value = "Açaí";
        this.quantidadeProduto.value = "";
        this.colheitaProduto.value = "";
        this.entregaProduto.value = "";
        this.armazenamentoProduto.value = "Ambiente";
        this.observacoesProduto.value = "";
        this.modalProduto.classList.add('active');
    },

    fecharModalProdutoFunc() {
        this.modalProduto.classList.remove('active');
        this.editandoId = null;
    },

    salvarProduto() {
        const tipo = this.tipoProduto.value;
        const quantidade = this.quantidadeProduto.value;
        const colheita = this.colheitaProduto.value;
        const entrega = this.entregaProduto.value;
        const armazenamento = this.armazenamentoProduto.value;
        const observacoes = this.observacoesProduto.value;
        // Seleciona imagem igual ao mercado, se houver
        let imagem = "";
        const mercado = this.dados.produtosMercado.find(p => p.tipo === tipo);
        if (mercado) {
            imagem = mercado.imagem;
        } else {
            imagem = `images/${this.slug(tipo)}.png`;
        }
        if (!tipo || !quantidade || !colheita || !entrega) {
            alert('Preencha todos os campos obrigatórios.');
            return;
        }
        if (this.editandoId) {
            const idx = this.dados.produtos.findIndex(p => p.id === this.editandoId);
            if (idx !== -1) {
                this.dados.produtos[idx] = {
                    id: this.editandoId,
                    tipo,
                    imagem,
                    quantidade,
                    colheita,
                    entrega,
                    armazenamento,
                    observacoes
                };
            }
            alert('Produto atualizado com sucesso!');
        } else {
            this.dados.produtos.push({
                id: Date.now(),
                tipo,
                imagem,
                quantidade,
                colheita,
                entrega,
                armazenamento,
                observacoes
            });
            alert('Produto cadastrado com sucesso!');
        }
        this.renderEstoqueIlustrado();
        this.fecharModalProdutoFunc();
    },

    removerProduto(id) {
        if (confirm('Tem certeza que deseja remover este produto do estoque?')) {
            this.dados.produtos = this.dados.produtos.filter(p => p.id !== id);
            this.renderEstoqueIlustrado();
        }
    },

    editarProduto(id) {
        const produto = this.dados.produtos.find(p => p.id === id);
        if (!produto) return;
        this.editandoId = id;
        this.tituloModalProduto.textContent = "Editar Produto do Estoque";
        this.tipoProduto.value = produto.tipo;
        this.quantidadeProduto.value = produto.quantidade;
        this.colheitaProduto.value = produto.colheita;
        this.entregaProduto.value = produto.entrega;
        this.armazenamentoProduto.value = produto.armazenamento;
        this.observacoesProduto.value = produto.observacoes;
        this.modalProduto.classList.add('active');
    },

    carregarProdutosMercado() {
        this.listaProdutosMercado.innerHTML = '';
        let produtos = this.dados.produtosMercado;
        const filtroProduto = this.filtroProduto.value;
        const filtroCidade = this.filtroCidade.value;
        if (filtroProduto) {
            produtos = produtos.filter(p => p.tipo === filtroProduto);
        }
        if (filtroCidade) {
            produtos = produtos.filter(p => p.localizacao === filtroCidade);
        }
        if (produtos.length === 0) {
            this.listaProdutosMercado.innerHTML = '<p>Nenhum produto encontrado.</p>';
            return;
        }
        produtos.forEach(produto => {
            this.listaProdutosMercado.appendChild(this.criarCardMercado(produto));
        });
    },

    criarCardMercado(produto) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.tipo}">
            <div class="product-details" style="margin-top:0.5rem;">
                <h3 style="margin-bottom:0.3rem;">${produto.tipo}</h3>
                <p><strong>Produtor:</strong> ${produto.produtor}</p>
                <p><strong>Localização:</strong> ${produto.localizacao}</p>
                <p><strong>Disponível:</strong> ${produto.quantidade} unidades</p>
                <p><strong>Preço:</strong> R$ ${produto.preco.toFixed(2)}</p>
                <p><strong>Frete:</strong> R$ ${produto.frete.toFixed(2)}</p>
                <button style="margin-top:0.7rem;width:100%;">Comprar</button>
            </div>
        `;
        return card;
    },

    carregarEntregas() {
        this.listaEntregas.innerHTML = '';
        this.dados.entregas.forEach(entrega => {
            this.listaEntregas.appendChild(this.criarCardEntrega(entrega));
        });
    },

    criarCardEntrega(entrega) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <h3>${entrega.produto}</h3>
            <div class="product-details">
                <p><strong>Quantidade:</strong> ${entrega.quantidade}</p>
                <p><strong>Produtor:</strong> ${entrega.produtor}</p>
                <p><strong>Previsão de Entrega:</strong> ${this.formatarData(entrega.previsao)}</p>
                <p><strong>Status:</strong> ${this.obterStatusEntrega(entrega.status)}</p>
            </div>
        `;
        return card;
    },

    formatarData(dataString) {
        if (!dataString) return '';
        const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
        return new Date(dataString).toLocaleDateString('pt-BR', options);
    },

    obterStatusEntrega(status) {
        const statusMap = {
            'reservado': 'Produto Reservado',
            'transporte': 'Em Transporte',
            'chegando': 'Chegando',
            'entregue': 'Entregue'
        };
        return statusMap[status] || 'Status Desconhecido';
    }
};
document.addEventListener('DOMContentLoaded', () => {
    NossaSafraApp.init();
});
