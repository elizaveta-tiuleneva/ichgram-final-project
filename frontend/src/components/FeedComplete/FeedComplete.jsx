import updatesCheck from "../../assets/icons/updates-check.png";
import styles from "./FeedComplete.module.scss";

function FeedComplete() {
  return (
    <section className={styles.container}>
      <img
        className={styles.icon}
        src={updatesCheck}
        alt=""
      />

      <h2 className={styles.title}>
        You've seen all the updates
      </h2>

      <p className={styles.description}>
        You have viewed all new publications
      </p>
    </section>
  );
}

export default FeedComplete;