import { useState, useEffect, useCallback } from 'react';
import { Upload, Heart, Clock, ChefHat } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { communityService } from '../services/api';
import PageHeading from '../components/common/PageHeading';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
const CommunityPage = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    recipe: '',
    image: null
  });
  const [previewImage, setPreviewImage] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setFeedError('');
    try {

      setPosts(await communityService.getPosts());
    } catch (error) {
      setFeedError(error.message || 'Could not load community recipes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file
      }));

      const reader = new FileReader();
      reader.onload = (e) => setPreviewImage(e.target.result);
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?._id) {
      setError('Sign in to share a recipe.');
      return;
    }
    if (!formData.title || !formData.recipe || !formData.image) {
      setError('Add a title, instructions, and a photo before sharing.');
      return;
    }

    setUploading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('recipe', formData.recipe);
      formDataToSend.append('image', formData.image);

      const newPost = await communityService.createPost(user._id, formDataToSend);
      setPosts(prev => [newPost.data, ...prev]);

      setFormData({
        title: '',
        recipe: '',
        image: null
      });
      setPreviewImage(null);

      setNotice('Your recipe has been shared.');
    } catch (error) {
      setError(error.message || 'Could not share your recipe. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const likes = await communityService.toggleLike(postId, user._id);
      setPosts(prev => prev.map(post => post._id === postId ? { ...post, likes } : post));
    } catch (error) {
      setError(error.message || 'Could not update your like. Please try again.');
    }
  };

  return (
    <div className="page-section">
      <div className="site-container py-10 sm:py-14">


        <PageHeading eyebrow="Made by the community" title="Share a recipe" description="Add your own dish to the community kitchen." />
        {isAuthLoading ? <LoadingState label="Checking your account..." /> : !user && (
          <div className="content-card mx-auto mb-12 mt-6 flex max-w-3xl flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <p className="text-sm leading-6 text-stone-600">Sign in to share your own recipes and like community posts.</p>
            <Link to="/login" className="button-primary">Sign in</Link>
          </div>
        )}
        {user && (
        <section className="content-card mx-auto mb-12 max-w-3xl p-5 sm:p-8">

          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && <p role="alert" className="feedback-error">{error}</p>}
            {notice && <p role="status" className="feedback-success">{notice}</p>}

            <div>
              <label htmlFor="community-title" className="mb-2 block text-sm font-medium text-stone-700">
                Dish Name
              </label>
              <input
                type="text"
                id="community-title"
                name="title"
                required
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter your dish name..."
                className="field-control"
              />
            </div>


            <div>
              <label htmlFor="community-recipe" className="mb-2 block text-sm font-medium text-stone-700">
                Recipe Instructions
              </label>
              <textarea
                name="recipe"
                id="community-recipe"
                required
                value={formData.recipe}
                onChange={handleInputChange}
                placeholder="Share your recipe steps, ingredients, and cooking tips..."
                rows="6"
                className="field-control min-h-36 resize-y"
              />
            </div>


            <div>
              <label htmlFor="community-image" className="mb-2 block text-sm font-medium text-stone-700">
                Dish Photo
              </label>
              <div               className="relative rounded-xl border-2 border-dashed border-stone-300 p-7 text-center transition-colors hover:border-orange-400">
                {previewImage ? (
                  <div className="space-y-4">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="mx-auto max-h-48 rounded-lg shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewImage(null);
                        setFormData(prev => ({ ...prev, image: null }));
                      }}
                      className="text-red-500 hover:text-red-700 font-medium"
                    >
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="mx-auto w-12 h-12 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-400">PNG, JPG up to 10MB</p>
                  </div>
                )}
                <input
                  type="file"
                  id="community-image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading || !formData.title || !formData.recipe || !formData.image}
              className="button-primary w-full"
            >
              {uploading ? 'Sharing Recipe...' : 'Share Recipe'}
            </button>
          </form>
        </section>
        )}

        <section>
          <PageHeading eyebrow="From the table" title="Community recipes" description="Ideas and cooking notes shared by fellow food lovers." as="h2" />

          {loading ? (
            <LoadingState label="Loading community recipes..." />
          ) : feedError ? (
            <EmptyState title="Community recipes could not be loaded" description={feedError} actionLabel="Try again" onAction={fetchPosts} />
          ) : posts.length === 0 ? (
            <EmptyState title="The community kitchen is quiet" description="Be the first to share a recipe with everyone." icon={ChefHat} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post, index) => (
                <div
                  key={post._id || index}
                  className="content-card overflow-hidden"
                >

                  <div className="relative overflow-hidden">
                    {post.photo ? (
                      <img
                        src={post.photo}
                        alt={post.title}
                        loading="lazy"
                        className="h-56 w-full bg-stone-100 object-cover"
                      />
                    ) : (
                      <div role="img" aria-label={`${post.title} photo unavailable`} className="grid h-56 place-items-center bg-orange-50 text-orange-700">
                        <div className="flex flex-col items-center gap-2 text-sm"><ChefHat size={28} aria-hidden="true" />Photo unavailable</div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                  </div>


                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-800 mb-3">
                      {post.title}
                    </h3>

                    <div className="flex items-center text-gray-600 mb-4">

                      <Clock className="w-4 h-4  mr-2" />
                      <span className="text-sm">
                        {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Recently'}
                      </span>
                    </div>

                    <p className="text-gray-700 mb-4 overflow-hidden" style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {post.recipe}
                    </p>

                    <div className="flex items-center justify-between">
                      {user ? (
                        <button
                          type="button"
                          onClick={() => handleLike(post._id)}
                          className="inline-flex items-center gap-2 text-sm text-stone-600 transition-colors hover:text-rose-600"
                        >
                          <Heart className="size-5" />
                          <span>{Array.isArray(post.likes) ? post.likes.length : post.likes || 0} likes</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-3 text-sm text-stone-600">
                          <span>{Array.isArray(post.likes) ? post.likes.length : post.likes || 0} likes</span>
                          <Link to="/login" className="font-medium text-orange-700 hover:text-orange-800">Sign in to like</Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default CommunityPage;