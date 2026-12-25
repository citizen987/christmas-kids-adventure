import './ui/style.css';
import { t } from './content';
import { App } from './app';

document.title = t('app.title');
new App(document.getElementById('app')!);
