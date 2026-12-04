# Myrlla Lara Beauty Studio · Site de agendamento

Site estático (GitHub Pages) + banco de dados gratuito (Supabase).

## Arquivos
- `index.html` – o site
- `config.js` – onde você cola os dados do Supabase
- `supabase.sql` – cria o banco, as regras de segurança e a trava de horários
- `logo.svg` – ícone do site

## 1. Criar o banco (Supabase) – uns 5 minutos
1. Crie uma conta em https://supabase.com e clique em **New project** (região: São Paulo).
2. Abra `supabase.sql`, troque `EMAIL_DA_MYRLLA@exemplo.com` pelo e-mail da Myrlla.
3. No Supabase, vá em **SQL Editor → New query**, cole todo o conteúdo do arquivo e clique em **Run**.
4. Vá em **Authentication → Users → Add user → Create new user**, use o **mesmo e-mail** e crie uma senha para a Myrlla (marque "Auto Confirm User").
5. Vá em **Authentication → Sign In / Providers** e **desligue "Allow new users to sign up"** (assim ninguém mais cria conta de administradora).
6. Vá em **Project Settings → API** e copie a **Project URL** e a chave **anon public**.

## 2. Configurar o site
Abra `config.js` e cole a URL e a chave anon nos lugares indicados.
A chave *anon* pode ficar pública: as regras do banco só deixam as clientes ver horários ocupados (sem nomes) e criar/cancelar o próprio agendamento.

## 3. Publicar no GitHub Pages
1. Crie um repositório (ex.: `agenda-myrlla`) e envie todos os arquivos desta pasta.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)` e salve.
3. Em 1–2 minutos o site fica em `https://SEU-USUARIO.github.io/agenda-myrlla/`.
4. (Opcional) Domínio próprio: em **Settings → Pages → Custom domain**.

## Como usar
- **Clientes:** escolhem serviços, dia e horário, informam nome e WhatsApp e confirmam. O horário fica ocupado na hora para todo mundo. "Meus agendamentos" fica salvo no celular de quem agendou.
- **Myrlla:** no rodapé, **Área da Myrlla** (ou `.../#admin`), entra com e-mail e senha:
  - **Agenda:** vê todos os agendamentos, cancela, fala com a cliente, agenda para quem ligar e bloqueia horários/dias.
  - **Horários de atendimento:** dias abertos, horário de abrir e fechar, pausa, intervalo entre horários e quantos dias à frente a agenda fica aberta.
  - **Serviços e durações:** nome, categoria, minutos, preço, ativar/desativar, criar e excluir.

## Como o conflito de horários é evitado
O banco tem uma regra (`sem_conflito`) que recusa qualquer agendamento que se sobreponha a outro confirmado, mesmo que duas pessoas confirmem no mesmo segundo. Duração, preço, expediente e pausa também são conferidos no servidor.

## Observações
- Fuso horário usado no servidor: `America/Fortaleza` (mesmo horário do Piauí).
- O plano grátis do Supabase pausa projetos sem nenhum acesso por 7 dias; com o site em uso isso não acontece.
