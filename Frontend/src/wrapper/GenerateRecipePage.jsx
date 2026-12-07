import { useState, useRef } from 'react';
import { Upload, Camera, Sparkles, ChefHat, Users } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { dishService } from '../services/api';
import RecipeDetails from '../components/common/RecipeDetails';
export default function DishRecipeGenerator() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [results, setResults] = useState(null);
  const {user}=useAuth();
  const fileInputRef = useRef(null);
  const [image,setImage]=useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');


  const handleImageUpload = (file) => {
    if (!file?.type.startsWith('image/')) {
      setError('Choose an image file to generate a recipe.');
      return;
    }

    setError('');
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
      };
      reader.readAsDataURL(file);
      setImage(file);
      generateRecipe(file);
  };

  const generateRecipe=async (image)=>{
    setIsLoading(true);
    setError('');
    setResults(null);
    try{
         const formData = new FormData();
         formData.append('image', image);
        setResults(await dishService.generateRecipe(formData));
    }
    catch(requestError){
      setError(requestError.message || 'Could not generate a recipe from this image.');
    } finally {
      setIsLoading(false);
    }
  }





   const addToFav=async (strMeal,servings,ingredients,steps)=>{
      setIsSaving(true);
      setError('');
      try{
           const formData = new FormData();
    formData.append('image', image);
    formData.append('strMeal', strMeal);
    formData.append('servings', servings);
    formData.append('ingredients', JSON.stringify(ingredients));
    formData.append('steps', JSON.stringify(steps));

          await dishService.saveFavorite(user._id, formData);
          setNotice('Added to your favourites.');
      } catch(requestError){
        setError(requestError.message || 'Could not save this recipe.');
      } finally {
        setIsSaving(false);
      }
   }

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };


  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleImageUpload(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const resetUpload = () => {
    setUploadedImage(null);
    setResults(null);
    setIsLoading(false);
    setImage(null);
    setError('');
    setNotice('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>

    <div className="page-section">

      <div className="site-container grid gap-6 py-8 lg:grid-cols-[340px_1fr] lg:py-12">

        <aside className="space-y-5">
        <div className="text-center mb-8">
          <div className="flex items-center gap-2 mb-3">
            <ChefHat className="h-6 w-6 text-orange-600" />
            <h1 className="text-xl font-semibold text-stone-900">Photo recipe generator</h1>
            <Sparkles className="h-4 w-4 text-orange-500" />
          </div>
          <p className="text-sm leading-relaxed text-stone-600">
            Upload a dish photo to get AI-generated ingredients and recipe
          </p>
        </div>


        {!uploadedImage && (
          <div className="content-card p-4">
            <div
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 relative overflow-hidden ${
                isDragOver
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-stone-300 hover:border-orange-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="relative z-10">
                {isDragOver ? (
                  <Camera className="w-12 h-12 text-orange-600 mx-auto mb-3" />
                ) : (
                  <Upload className="w-12 h-12 text-stone-400 mx-auto mb-3" />
                )}

                <h3 className="text-lg font-semibold text-stone-900 mb-2">
                  {isDragOver ? 'Drop photo here!' : 'Upload Dish Photo'}
                </h3>
                <p className="text-stone-500 mb-4 text-sm">
                  Drag & drop or click to browse
                </p>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="button-primary"
                >
                  <Upload className="w-4 h-4 inline mr-1" />
                  Choose Photo
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <p className="mt-3 text-xs text-stone-500">
                  Select an image file to get started.
                </p>
              </div>
            </div>
          </div>
        )}


        {uploadedImage && (
          <div className="content-card p-4">
            <div className="text-center">
              <img
                src={uploadedImage}
                alt="Selected dish"
                className="w-full rounded-xl shadow-lg object-cover mb-4 max-h-40"
              />
              <h3 className="text-lg font-semibold text-stone-900 mb-2">
                {isLoading ? 'Analyzing your dish' : results?.name || 'Image selected'}
              </h3>
              <p className="text-stone-500 mb-4 text-sm">
                {isLoading ? 'Our AI is preparing your recipe.' : error ? 'Try another photo or choose this one again.' : 'Your recipe is ready to view.'}
              </p>
              <button
                onClick={resetUpload}
                className="button-secondary w-full"
              >
                Upload Different Photo
              </button>
               {results && <button
                type="button"
                onClick={() => addToFav(results.name,results.servings,results.ingredients,results.steps)}
                className="button-secondary mt-3 w-full"
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Add to Favourites'}
              </button>}
            </div>
          </div>
        )}



        {isLoading && (
          <div className="content-card p-6 text-center">
            <div className="relative">
              <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-600"></div>
            </div>
            <h3 className="text-lg font-semibold text-stone-900 mb-2">Processing...</h3>
            <p className="text-stone-500 text-sm">Generating your recipe</p>
          </div>
        )}
        </aside>


      <div className="content-card min-h-[480px] p-5 sm:p-8">
        {error && <p role="alert" className="feedback-error mb-5">{error}</p>}
        {notice && <p role="status" className="feedback-success mb-5">{notice}</p>}
        {results && !isLoading ? (
          <RecipeDetails recipe={results} />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-stone-500">
              <ChefHat className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-stone-800 mb-2">{error ? 'Recipe generation failed' : 'Ready to cook?'}</h3>
              <p className="text-sm leading-6">{error ? 'Choose another photo or try again.' : 'Upload a dish photo to get an AI-generated recipe.'}</p>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
    </>
  );
}