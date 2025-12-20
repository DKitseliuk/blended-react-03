import * as Yup from "yup";
import { Field, Form, Formik, FormikHelpers, ErrorMessage } from "formik";

import css from "./CreatePostForm.module.css";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPost } from "../../services/postService";

interface PostFormProps {
  onClose: () => void;
}

interface FormValues {
  title: string;
  body: string;
}

const PostSchema = Yup.object().shape({
  title: Yup.string()
    .min(3, "Title must by 3 letters at least")
    .max(50, "Title is too long")
    .required("Title is required!"),
  body: Yup.string().max(500, "Content is too long").required("Content is required"),
});

const initialFormValues: FormValues = {
  title: "",
  body: "",
};

export default function PostForm({ onClose }: PostFormProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
      alert("Post created successfully!");
      onClose();
    },
  });

  function handleSubmit(values: FormValues, actions: FormikHelpers<FormValues>) {
    mutation.mutate(values);
    if (mutation.isSuccess) actions.resetForm();
  }

  return (
    <Formik initialValues={initialFormValues} onSubmit={handleSubmit} validationSchema={PostSchema}>
      <Form className={css.form}>
        <div className={css.formGroup}>
          <label htmlFor="title">Title</label>
          <Field id="title" type="text" name="title" className={css.input} />
          <ErrorMessage name="title" component="span" className={css.error} />
        </div>

        <div className={css.formGroup}>
          <label htmlFor="body">Content</label>
          <Field id="body" as="textarea" name="body" rows="8" className={css.textarea} />
          <ErrorMessage name="body" component="span" className={css.error} />
        </div>

        <div className={css.actions}>
          <button type="button" className={css.cancelButton} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={css.submitButton} disabled={mutation.isPending}>
            Create post
          </button>
        </div>
      </Form>
    </Formik>
  );
}
