# CARINA 2027 — versão 2 (preparação para sincronização)

Inclui tudo o que existia na primeira versão, mais interface de configuração Supabase, autenticação por email/palavra-passe e sincronização de um registo JSON privado por utilizador.

## Antes de usar
1. No Supabase, abre **SQL Editor** → **New query**.
2. Abre o ficheiro `SUPABASE_SETUP.sql`, copia todo o conteúdo e cola no editor SQL do Supabase. Carrega em **Run**.
3. Publica os ficheiros desta pasta num alojamento HTTPS estático.
4. Abre a aplicação, entra em **Definições & dados**, cola a **Project URL** e a **Publishable key** (sb_publishable_...) e toca em **Guardar ligação**.
5. Cria a conta com o teu email. Se o Supabase pedir confirmação, abre o email e confirma. Depois inicia sessão.
6. Repete apenas a configuração URL/chave no outro dispositivo e inicia sessão com a mesma conta.

## Segurança
- Usa apenas a chave `sb_publishable_` (ou anon legacy, se o teu projeto ainda a usar). Nunca uses `secret` nem `service_role` no browser.
- O SQL ativa RLS e limita cada linha ao `auth.uid()` da conta autenticada.
- Mantém a confirmação de email ativa. Para testes, o Supabase pode exigir que confirmes o endereço antes do primeiro login.
- A chave publicável não é uma palavra-passe; a proteção dos dados depende da autenticação e das políticas RLS. Não publiques dados reais até correres o SQL e testares com a tua conta.

## Limitações desta versão
- Sincroniza o conteúdo do planner como um único documento JSON por utilizador. Para evitar conflitos, usa um dispositivo de cada vez enquanto editas; sincronização simultânea em dois dispositivos pode fazer prevalecer a última gravação.
- Fotografias são guardadas dentro do JSON e podem aumentar rapidamente o tamanho. Esta versão ainda não usa Supabase Storage para imagens.
- A aplicação mantém também uma cópia local no navegador. Exporta um backup em Definições & dados antes de atualizações importantes.
- O código necessita de HTTPS e acesso à internet para autenticação/sincronização. O modo offline mantém a cópia local, sem enviar alterações até voltar a estar online e a sessão estar ativa.
