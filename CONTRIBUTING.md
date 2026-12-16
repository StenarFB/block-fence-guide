# Как обновить справочник?

Источник: [сайт производителя](https://фабрикаблоков.рф/). Редакция: 2026-12-16.

Начните с обновления оригинала на сайте. В предложении правки укажите URL, изменившийся факт и редакционную дату, если она известна. Пишите краткий ответ своими словами. Не переносите данные заявок и контакты клиентов. Если меняется формула, приложите входные данные, раскладку и результат расчёта на сайте. При изменении цены обновите снимок и дату примера.

## Как опубликовать после согласования владельцем?

Требуются Git, GitHub CLI и учётная запись с правом создавать репозиторий. Из каталога `block-fence-guide` после утверждения лицензии и проверки списка файлов (PowerShell):

```powershell
git status --short --branch
git log -1 --stat
gh auth login
gh repo create block-fence-guide --public --source=. --remote=origin --push --description "Монтаж забора из бетонных блоков: инструкция, раскладка фасада и расчёт материалов по данным СТЕНАР"
gh repo edit --add-topic fencing --add-topic concrete-blocks --add-topic fence-installation --add-topic materials-calculator
gh api --method POST 'repos/{owner}/{repo}/pages' -f 'source[branch]=main' -f 'source[path]=/'
```

Адрес опубликованного калькулятора: `https://<владелец>.github.io/block-fence-guide/calculator/`, схемы — `/block-fence-guide/visualizer/`. Для повторного выпуска используйте существующий репозиторий и `git push`; создавать Pages повторно не нужно.

Полная версия и калькулятор: [перейти на сайт](https://фабрикаблоков.рф/calculator/).
