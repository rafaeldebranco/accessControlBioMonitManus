# Guia de Contribuição

Obrigado por considerar contribuir para o Access Control and Biometric Video Monitoring System! Este documento fornece diretrizes e instruções para contribuir com o projeto.

## Código de Conduta

Este projeto adota um Código de Conduta que esperamos que todos os contribuidores sigam. Por favor, leia [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) para entender as expectativas.

## Como Contribuir

### Reportando Bugs

Antes de criar um relatório de bug, verifique a lista de issues, pois você pode descobrir que o bug já foi reportado. Quando estiver criando um relatório de bug, inclua o máximo de detalhes possível:

- **Use um título claro e descritivo**
- **Descreva os passos exatos para reproduzir o problema**
- **Forneça exemplos específicos para demonstrar os passos**
- **Descreva o comportamento observado e o que você esperava ver**
- **Inclua screenshots ou screencasts se possível**
- **Inclua seu ambiente (OS, versão do Node.js, etc.)**

### Sugestões de Melhorias

As sugestões de melhorias são bem-vindas! Ao criar uma sugestão de melhoria, inclua:

- **Use um título claro e descritivo**
- **Forneça uma descrição detalhada da melhoria sugerida**
- **Liste alguns exemplos de como essa melhoria seria usada**
- **Explique por que essa melhoria seria útil**

### Pull Requests

- Preencha o template de pull request fornecido
- Siga os estilos de código do projeto
- Inclua testes apropriados
- Atualize a documentação conforme necessário
- Termine todos os arquivos com uma nova linha

## Processo de Desenvolvimento

### 1. Fork o Repositório

```bash
git clone https://github.com/seu-usuario/accessControlBioMonitManus.git
cd accessControlBioMonitManus
```

### 2. Crie uma Branch para sua Feature

```bash
git checkout -b feature/sua-feature-descritiva
```

Use nomes descritivos para suas branches:
- `feature/adicionar-notificacoes-email`
- `fix/corrigir-bug-login`
- `docs/atualizar-readme`
- `refactor/melhorar-performance-dashboard`

### 3. Faça suas Alterações

- Siga o estilo de código existente
- Adicione testes para novas funcionalidades
- Atualize a documentação conforme necessário

### 4. Commit suas Mudanças

Use mensagens de commit claras e descritivas:

```bash
git commit -m "Adicionar notificações por email para eventos de acesso"
```

Siga estas convenções:
- Use o imperativo ("Adicionar" não "Adicionado")
- Não capitalize a primeira letra
- Não termine com ponto
- Limite a 50 caracteres
- Se necessário, adicione mais detalhes após uma linha em branco

### 5. Push para sua Branch

```bash
git push origin feature/sua-feature-descritiva
```

### 6. Abra um Pull Request

Vá para o repositório no GitHub e clique em "Compare & pull request". Preencha o template de PR com:

- Descrição clara do que foi alterado
- Referência a issues relacionadas (ex: "Fixes #123")
- Screenshots ou screencasts se relevante
- Checklist de verificação

## Estilos de Código

### TypeScript

- Use tipos explícitos sempre que possível
- Evite `any`
- Use interfaces para objetos
- Use enums para valores constantes

```typescript
// ✅ Bom
interface User {
  id: number;
  name: string;
  email: string;
}

// ❌ Evite
interface User {
  id: any;
  name: any;
  email: any;
}
```

### React

- Use componentes funcionais com hooks
- Nomeie componentes com PascalCase
- Use custom hooks para lógica reutilizável
- Adicione PropTypes ou TypeScript para validação

```typescript
// ✅ Bom
interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
}

export function Button({ onClick, children }: ButtonProps) {
  return <button onClick={onClick}>{children}</button>;
}

// ❌ Evite
export function button(props: any) {
  return <button onClick={props.onClick}>{props.children}</button>;
}
```

### CSS/Tailwind

- Use classes Tailwind em vez de CSS customizado quando possível
- Mantenha a especificidade baixa
- Use variáveis CSS para cores e espaçamento

```tsx
// ✅ Bom
<div className="p-4 bg-blue-500 text-white rounded-lg">
  Conteúdo
</div>

// ❌ Evite
<div style={{ padding: '16px', backgroundColor: '#3b82f6', color: 'white' }}>
  Conteúdo
</div>
```

## Testes

- Adicione testes para novas funcionalidades
- Mantenha a cobertura de testes acima de 80%
- Use testes unitários para lógica
- Use testes de integração para fluxos

```bash
pnpm test
pnpm test:coverage
```

## Documentação

- Atualize o README.md se adicionar novas funcionalidades
- Adicione comentários para código complexo
- Mantenha a documentação sincronizada com o código
- Use Markdown para documentação

## Checklist antes de Submeter

- [ ] Meu código segue o estilo do projeto
- [ ] Executei `pnpm lint` e não há erros
- [ ] Executei `pnpm test` e todos os testes passam
- [ ] Adicionei testes para novas funcionalidades
- [ ] Atualizei a documentação conforme necessário
- [ ] Minhas mudanças não quebram nenhuma funcionalidade existente
- [ ] Meu PR tem uma descrição clara do que foi alterado

## Processo de Review

Seus PRs serão revisados por mantenedores do projeto. Esperamos:

1. **Revisão de Código**: Verificação de qualidade, estilo e segurança
2. **Testes**: Garantir que todos os testes passam
3. **Documentação**: Verificar se a documentação foi atualizada
4. **Feedback**: Comentários construtivos e sugestões

Esteja preparado para fazer ajustes baseado no feedback.

## Dúvidas?

- Abra uma issue com a tag `question`
- Procure por issues e PRs existentes
- Consulte a documentação no README.md

## Licença

Ao contribuir para este projeto, você concorda que suas contribuições serão licenciadas sob a MIT License.

## Agradecimentos

Obrigado por contribuir! Seus esforços ajudam a melhorar o projeto para todos.
