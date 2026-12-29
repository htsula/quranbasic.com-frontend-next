import ErrorPage from './_error';

// A static 404 so unmatched URLs don't invoke a function to run `_error`'s
// getInitialProps (which is why this wraps the component instead of re-exporting it).
const NotFoundPage = () => <ErrorPage />;

export default NotFoundPage;
