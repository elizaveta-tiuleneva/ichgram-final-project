import styles from "./PostGrid.module.scss";

function PostGrid({ posts = [], onPostClick, variant = "profile" }) {
  return (
    <div className={`${styles.grid} ${variant === "explore" ? styles.explore : ""}`}>
      {posts.map((post, index) => (
        <button
          key={post._id}
          type="button"
          className={`${styles.post} ${variant === "explore" && Math.floor(index / 5) * 5 + 5 <= posts.length && (index % 10 === 2 || index % 10 === 5) ? styles.tall : ""}`}
          onClick={() => onPostClick?.(post)}
          aria-label="Open publication"
          disabled={!onPostClick}
        >
          <img
            src={post.image}
            alt={post.description || "Publication"}
            loading="lazy"
          />
        </button>
      ))}
    </div>
  );
}

export default PostGrid;