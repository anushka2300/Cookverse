import { Link, useLocation } from 'react-router-dom';
import { buildLoginState } from '../../utils/loginRedirect';

/** Link to the login page that brings the visitor back to the current page afterwards. */
export default function LoginLink({ reason, children, ...linkProps }) {
  const location = useLocation();
  return <Link {...linkProps} to="/login" state={buildLoginState(location, reason)}>{children}</Link>;
}
