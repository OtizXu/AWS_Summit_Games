import './styles.css';
import './strings';
import { App } from './game';
import { initLang } from './i18n';

initLang();

const root = document.querySelector<HTMLDivElement>('#app');
if (root) {
  new App(root).mount();
}
