import styles from "./PostGrid.module.scss";

function PostGrid({ posts = [], onPostClick }) {
  return (
    <div className={styles.grid}>
      {posts.map((post) => (
        <button
          key={post._id}
          type="button"
          className={styles.post}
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