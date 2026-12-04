import { Link } from 'react-router-dom';
import styles from './Footer.module.scss';

function Footer({ onSearch, onNotifications, onCreate }) {
  return (
    <footer className={styles.footer}>
      <nav className={styles.navigation} aria-label="Footer navigation">
        <Link to="/home">Home</Link>

        <button type="button" onClick={onSearch}>
          Search
        </button>

        <Link to="/explore">Explore</Link>

        <Link to="/messages">Messages</Link>

        <button type="button" onClick={onNotifications}>
          Notifications
        </button>

        <button type="button" onClick={onCreate}>
          Create
        </button>
      </nav>

      <p className={styles.copyright}>
        © 2024 ICHgram
      </p>
    </footer>
  );
}

export default Footer;