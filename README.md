# Tênis à Beira-Mar

Jogo de tênis 3D que abre no navegador e pode ser instalado no celular.

## Publicar no GitHub Pages

1. Crie um repositório público no GitHub, por exemplo `tenis-beira-mar`.
2. Envie todo o conteúdo desta pasta para a raiz do repositório (o `index.html` fica na raiz).
3. Em Settings > Pages, escolha "Deploy from a branch", branch `main`, pasta `/ (root)`, e salve.
4. Em alguns minutos o jogo abre em `https://fabianosantosgithub.github.io/tenis-beira-mar/`.

Funciona em qualquer hospedagem de arquivos com HTTPS. Não há servidor nem banco de dados.

## Instalar no celular

- Android (Chrome): menu de três pontos > Adicionar à tela inicial > Instalar.
- iPhone (Safari): botão Compartilhar > Adicionar à Tela de Início.

## Jogar com um amigo

1. Os dois abrem o jogo e põem o nome em Meu perfil.
2. Um toca em Jogar com um amigo > Criar sala e envia o convite.
3. O outro abre o link e toca em Entrar. Quem usa o app já instalado pode digitar o código.

O piso e a duração são os de quem criou a sala.

## Como funciona

- Perfil, títulos e placar entre amigos ficam salvos só no aparelho de cada um.
- As salas usam o serviço público gratuito do PeerJS para um celular achar o outro. Depois, os dados do jogo vão direto entre eles, ou por um servidor intermediário quando a rede exige. Na conexão direta, um aparelho conhece o endereço IP do outro.
- O serviço é de terceiros e não tem garantia de disponibilidade. Para usar um servidor próprio, defina `self.TENIS_PEER` no `index.html` com as opções do PeerJS.

## Aviso de partidas

Ao terminar uma partida, o jogo envia apelido, rival, placar e piso a um Formulário do Google do dono do jogo. O jogador é avisado na tela Como jogar e pode desligar em Meu perfil. Para tirar ou trocar o destino, altere `self.TENIS_AVISO` no `index.html`.

## Atualizar

Substitua os arquivos no repositório, incluindo o `sw.js`, que muda a cada versão.
