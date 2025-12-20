import css from "./App.module.css";
import Modal from "../Modal/Modal";
import PostList from "../PostList/PostList";
import SearchBox from "../SearchBox/SearchBox";
import Pagination from "../Pagination/Pagination";
import CreatePostForm from "../CreatePostForm/CreatePostForm";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchPosts } from "../../services/postService";
import { Post } from "../../types/post";
import EditPostForm from "../EditPostForm/EditPostForm";

export default function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreatePost, setIsCreatePost] = useState(false);
  const [isEditPost, setIsEditPost] = useState(false);
  const [editedPost, setEditedPost] = useState<Post | null>(null);

  function toggleModal() {
    setIsModalOpen(!isModalOpen);
  }

  function toggleCreatePost() {
    setIsCreatePost(!isCreatePost);
  }

  function toggleEditPost(post?: Post) {
    if (post) {
      setEditedPost(post);
      setIsEditPost(true);
    } else {
      setEditedPost(null);
      setIsEditPost(false);
    }
  }

  const [debounceSearchQuery] = useDebounce(searchQuery, 300);
  const handlerSearchQuery = (newQuery: string): void => {
    setSearchQuery(newQuery);
    setCurrentPage(1);
  };

  const { data } = useQuery({
    queryKey: ["posts", debounceSearchQuery, currentPage],
    queryFn: () => fetchPosts(debounceSearchQuery, currentPage),
    placeholderData: keepPreviousData,
  });

  const posts = data?.posts ?? [];
  const totalPages = data?.totalCount ? Math.ceil(data.totalCount / 8) : 0;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onChange={handlerSearchQuery} />
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
        <button
          className={css.button}
          onClick={() => {
            toggleModal();
            toggleCreatePost();
          }}
        >
          Create post
        </button>
      </header>
      {isModalOpen && (
        <Modal
          onClose={() => {
            toggleModal();
            if (isCreatePost) toggleCreatePost();
            if (isEditPost) toggleEditPost();
          }}
        >
          {isCreatePost && (
            <CreatePostForm
              onClose={() => {
                toggleModal();
                toggleCreatePost();
              }}
            />
          )}
          {isEditPost && editedPost && (
            <EditPostForm
              initialValues={editedPost}
              onClose={() => {
                toggleModal();
                toggleEditPost();
              }}
            />
          )}
        </Modal>
      )}
      {posts.length > 0 && (
        <PostList posts={posts} toggleModal={toggleModal} toggleEditPost={toggleEditPost} />
      )}
    </div>
  );
}
