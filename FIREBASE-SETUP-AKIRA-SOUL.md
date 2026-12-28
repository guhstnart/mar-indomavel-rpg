# Configuração do Firebase — Akira e Soul

Este documento descreve os passos necessários no Console do Firebase para ativar as duas fichas. O código está preparado na branch `feature/akira-soul-paridade-alpha`, mas a criação de usuários e a publicação de regras do Firestore não podem ser feitas pelo repositório.

## 1. Autenticação

No projeto `mar-indomavel`:

1. Abra **Authentication → Sign-in method**.
2. Habilite **Email/Password**.
3. Em **Authentication → Users**, crie os usuários abaixo, caso ainda não existam:
   - Akira: `akira@marindomavel.com`
   - Soul Henri: `soul-henri@marindomavel.com`
4. Preserve a conta de Mestre já usada pelo Alpha: `mestre@marindomavel.com`. Crie-a somente se ainda não existir.

Defina as senhas no Console do Firebase. Nenhuma senha é armazenada nos arquivos desta branch.

Na tela de login:
- Ficha Akira: usuário `akira` ou `mestre`.
- Ficha Soul Henri: usuário `soul-henri` ou `mestre`.

## 2. Firestore

Cada personagem usa um documento próprio na coleção `fichas`:
- `fichas/akira`
- `fichas/soul-henri`

Os documentos são criados pelo primeiro salvamento após uma autenticação bem-sucedida.

Não encontrei um arquivo de regras do Firestore versionado neste repositório. Antes de testar a nuvem, abra **Firestore Database → Rules** e confira as regras atualmente publicadas. A lógica de autenticação do código pressupõe que cada jogador possa ler/escrever somente o documento do próprio personagem e que Mestre possa acessar os documentos dos personagens.

Exemplo de regra mínima para essa convenção (integre ao conjunto de regras existente; não substitua regras de outras coleções sem revisá-las):

```javascript
match /fichas/{personagem} {
  allow read, write: if request.auth != null
    && (
      request.auth.token.email == "mestre@marindomavel.com"
      || request.auth.token.email == personagem + "@marindomavel.com"
    );
}
```

## 3. O que sincroniza

Sincronizado pelo Firestore: dados da ficha, habilidades, inventário, histórico e eventos de rolagem.

Mantido localmente em cada computador: imagens da galeria, metadados da galeria, retrato selecionado e fundo selecionado. Cada ficha possui seu próprio banco IndexedDB.

A sincronização inclui proteção contra alterações concorrentes: quando dois computadores alteram a mesma ficha desde a última versão confirmada, a interface pede que o usuário escolha entre a versão local e a versão da nuvem, em vez de sobrescrever silenciosamente uma delas.

## 4. Teste recomendado

Depois de criar as contas e revisar as regras:

1. Abra a ficha de Akira e entre com a conta dele.
2. Altere um campo simples e aguarde a sincronização.
3. Abra Akira em outro navegador/computador com a mesma conta e confirme que a alteração chegou.
4. Repita com Soul Henri.
5. Com dois dispositivos abertos na mesma ficha, faça alterações diferentes nos dois e confirme que o aviso de conflito aparece.
6. Confirme que as imagens da galeria não aparecem no outro computador — isso é intencional.

A sintaxe dos arquivos foi verificada, mas a autenticação, as permissões do Firestore e a sincronização real exigem esses testes no Console e em dois dispositivos.
