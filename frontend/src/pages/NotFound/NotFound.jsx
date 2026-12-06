import phonesImage from "../../assets/images/login-phones.png";

import styles from "./NotFound.module.scss";

function NotFound() {
  return (
    <section
      className={styles.page}
      aria-labelledby="not-found-title"
    >
      <img
        className={styles.image}
        src={phonesImage}
        alt=""
      />

      <div className={styles.content}>
        <h1
          id="not-found-title"
          className={styles.title}
        >
          Oops! Page Not Found (404 Error)
        </h1>

        <p className={styles.description}>
          We're sorry, but the page you're looking for doesn't seem to exist.
          <br />
          If you typed the URL manually, please double-check the spelling.
          <br />
          If you clicked on a link, it may be outdated or broken.
        </p>
      </div>
    </section>
  );
}

export default NotFound;