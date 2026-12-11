import app from 'flarum/forum/app';
import trans from '../utils/trans';
import FormModal from 'flarum/common/components/FormModal';
import Button from 'flarum/common/components/Button';
import { gameAction } from '../utils/gameApi';

const t = (key, params) => trans('forum.players.' + key, params);

/**
 * "Are you sure?" for emailing a reminder to everyone who hasn't confirmed:
 * lists who will get it, then sends on Send.
 *
 * attrs: discussion, people (player rows), onsent(game)
 */
export default class RemindModal extends FormModal {
  className() {
    return 'RemindModal Modal--small';
  }

  title() {
    return t('host_menu.remind_title');
  }

  content() {
    const people = this.attrs.people || [];

    return (
      <div className="Modal-body">
        <p className="RemindModal-intro">{t('host_menu.remind_confirm', { count: people.length })}</p>
        <ul className="RemindModal-list">
          {people.map((p) => (
            <li key={p.id}>
              <i className="fas fa-user" aria-hidden="true" /> {p.user.displayName}
            </li>
          ))}
        </ul>
        <div className="RemindModal-actions">
          <Button type="button" className="Button" onclick={() => this.hide()} disabled={this.loading}>
            {t('cancel')}
          </Button>
          <Button type="submit" className="Button Button--primary" icon="fas fa-envelope" loading={this.loading}>
            {t('host_menu.remind_send')}
          </Button>
        </div>
      </div>
    );
  }

  async onsubmit(e) {
    e.preventDefault();
    this.loading = true;

    try {
      const game = await gameAction(this.attrs.discussion.id(), { action: 'remind' });
      this.attrs.onsent(game);
      this.hide();
      app.alerts.show({ type: 'success' }, t('host_menu.remind_sent', { count: (this.attrs.people || []).length }));
    } finally {
      this.loading = false;
      m.redraw();
    }
  }
}
