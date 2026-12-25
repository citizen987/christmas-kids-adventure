import './ui/styles/index.css';
import { App } from './app/app.ts';
import { keepPageStill } from './ui/page.ts';

keepPageStill();
new App(document.getElementById('app')!);
