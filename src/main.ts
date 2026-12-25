import './ui/styles/index.css';
import { App } from './app/app.ts';
import { t } from './content.ts';

document.title = t('app.title');
new App(document.getElementById('app')!);
