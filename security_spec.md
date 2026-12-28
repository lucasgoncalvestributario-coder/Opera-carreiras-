# Ópera Carreiras — Especificação de Segurança (TDD)

## Invariantes de Dados

1. Nenhum aluno pode ler, listar, editar ou excluir currículos (`resumes`), fotos (`resumePhotos`) ou perfis (`studentProfiles`) de outro aluno.
2. Apenas administradores autenticados com e-mail verificado (`lucasgoncalvestributario@gmail.com` ou UID em `admins/{uid}`) podem listar todos os alunos/currículos e editar/excluir cadastros de terceiros ou atualizar a logo oficial em `appConfig/branding`.
3. `ownerId`, `uid` e `createdAt` são imutáveis após a criação.
4. `createdAt` e `updatedAt` exigem estritamente `request.time`.
5. Nenhum documento aceita campos não declarados (`hasOnly`).
6. Todos os IDs de documento validam `^[a-zA-Z0-9_-]+$` com tamanho máximo de 128 caracteres.
7. Todos os arrays possuem limite máximo estrito (`experiences <= 12`, `educations <= 10`, `courses <= 20`, `technicalSkills <= 25`, `softSkills <= 20`, `sectionOrder <= 8`).
8. Fotos em `resumePhotos` são limitadas a 200.000 caracteres e restritas ao proprietário/admin.

## Cenários de Ataque Avaliados (Dirty Dozen)

1. Aluno A tenta ler `/resumes/{resumeDeB}` -> `PERMISSION_DENIED`.
2. Aluno A tenta listar `/resumes` sem filtro `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
3. Aluno A tenta criar currículo com `ownerId = uidDeB` -> `PERMISSION_DENIED`.
4. Usuário não verificado tenta usar e-mail do admin (`email_verified: false`) -> `PERMISSION_DENIED`.
5. Aluno tenta gravar campo extra `isAdmin: true` em `studentProfiles` -> `PERMISSION_DENIED`.
6. Aluno tenta gravar em `/admins/{uid}` para auto-promoção -> `PERMISSION_DENIED`.
7. Aluno tenta alterar `createdAt` em atualização de currículo -> `PERMISSION_DENIED`.
8. Aluno tenta injetar string de 1MB em `personal.fullName` ou ID longo -> `PERMISSION_DENIED`.
9. Usuário não autenticado tenta acessar `/studentProfiles` ou `/resumes` -> `PERMISSION_DENIED`.
10. Aluno tenta enviar array `experiences` com mais de 12 itens -> `PERMISSION_DENIED`.
11. Aluno tenta gravar `template: "hacked"` fora da lista permitida -> `PERMISSION_DENIED`.
12. Aluno comum tenta sobrescrever `/appConfig/branding` -> `PERMISSION_DENIED`.
