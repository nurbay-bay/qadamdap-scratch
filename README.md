# Scratch в QadamDAP — исходный код

Программа «Scratch» с сайта уроков информатики QadamDAP: официальный редактор Scratch и обвязка, которая загружает в него задание и отдаёт ответ. Лицензия — [AGPL-3.0](LICENSE).

QadamDAP бағдарламасындағы Scratch-тың бастапқы коды. Лицензия — AGPL-3.0.

Source code of the Scratch app used on the QadamDAP website, licensed under AGPL-3.0.

## Сборка / Build

```bash
npm install
npm run build
```

Результат — в `dist/scratch/`. Нужны Node.js 20.11 или новее, `tar` и интернет.

## Состав

- `apps/scratch/` — обвязка редактора.
- `apps/_lib/` — общие файлы, которые входят в эту сборку.
- Редактор: [@scratch/scratch-gui](https://github.com/scratchfoundation/scratch-editor), © Massachusetts Institute of Technology, © Scratch Foundation. Скачивается из npm; две правки готовой сборки описаны в `apps/scratch/assets.mjs` (`PATCH`).

Scratch — товарный знак Scratch Foundation. QadamDAP не связан с Scratch Foundation. Остальной код QadamDAP в этот репозиторий не входит и под эту лицензию не подпадает.
