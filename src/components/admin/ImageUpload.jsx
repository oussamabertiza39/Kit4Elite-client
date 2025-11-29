import React, { useState } from 'react';
import { Upload, X, Loader, Link as LinkIcon, Image as ImageIcon, Eye, ExternalLink } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import api from '../../services/api';

const ImageUpload = ({ 
  value, 
  onChange, 
  type = 'product', 
  multiple = false,
  label = 'Image',
  required = false 
}) => {
  const [uploadMode, setUploadMode] = useState('upload');
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [previewUrls, setPreviewUrls] = useState(Array.isArray(value) ? value : value ? [value] : []);
  const [showRealUrl, setShowRealUrl] = useState({});

  // Handle file selection and upload
  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      if (multiple) {
        const formData = new FormData();
        Array.from(files).forEach(file => {
          formData.append('images', file);
        });

        const { data } = await api.post(`/upload/${type}/multiple`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        const uploadedUrls = data.images.map(img => img.url);
        setPreviewUrls([...previewUrls, ...uploadedUrls]);
        onChange([...previewUrls, ...uploadedUrls]);
      } else {
        const formData = new FormData();
        formData.append('image', files[0]);

        const { data } = await api.post(`/upload/${type}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        setPreviewUrls([data.url]);
        onChange(data.url);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Handle URL input
  const handleUrlSubmit = () => {
    if (!urlInput.trim()) return;

    if (multiple) {
      setPreviewUrls([...previewUrls, urlInput]);
      onChange([...previewUrls, urlInput]);
    } else {
      setPreviewUrls([urlInput]);
      onChange(urlInput);
    }
    setUrlInput('');
  };

  // Remove image
  const handleRemoveImage = (index) => {
    const newUrls = previewUrls.filter((_, i) => i !== index);
    setPreviewUrls(newUrls);
    
    if (multiple) {
      onChange(newUrls);
    } else {
      onChange(newUrls[0] || '');
    }
  };

  // Edit URL directly
  const handleEditUrl = (index, newUrl) => {
    const newUrls = [...previewUrls];
    newUrls[index] = newUrl;
    setPreviewUrls(newUrls);
    
    if (multiple) {
      onChange(newUrls);
    } else {
      onChange(newUrls[0] || '');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase text-gray-400">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        
        {/* Mode Toggle */}
        <div className="flex gap-2 bg-black/50 p-1 rounded-sm border border-white/10">
          <button
            type="button"
            onClick={() => setUploadMode('upload')}
            className={`px-3 py-1 text-[10px] font-bold uppercase transition-colors rounded-sm ${
              uploadMode === 'upload' 
                ? 'bg-white text-black' 
                : 'text-gray-500 hover:text-white'
            }`}
          >
            <Upload size={12} className="inline mr-1" />
            Upload
          </button>
          <button
            type="button"
            onClick={() => setUploadMode('url')}
            className={`px-3 py-1 text-[10px] font-bold uppercase transition-colors rounded-sm ${
              uploadMode === 'url' 
                ? 'bg-white text-black' 
                : 'text-gray-500 hover:text-white'
            }`}
          >
            <LinkIcon size={12} className="inline mr-1" />
            URL
          </button>
        </div>
      </div>

      {/* Preview Grid with Edit Functionality */}
      {previewUrls.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {previewUrls.map((url, index) => (
            <div key={index} className="space-y-2">
              {/* Image Preview */}
              <div className="relative group aspect-square bg-black border border-white/10 rounded-sm overflow-hidden">
                <img 
                  src={url} 
                  alt={`Preview ${index + 1}`} 
                  className="w-full h-full object-contain p-2"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/200?text=Error';
                  }}
                />
                
                {/* Action Buttons */}
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => window.open(url, '_blank')}
                    className="p-1 bg-blue-500 text-white rounded-full hover:bg-blue-600"
                    title="View full image"
                  >
                    <ExternalLink size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    title="Remove image"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
              
              {/* Editable URL */}
              <div className="relative">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => handleEditUrl(index, e.target.value)}
                  className="w-full bg-black border border-white/10 text-white text-[10px] p-2 rounded-sm focus:border-white outline-none font-mono"
                  placeholder="Image URL"
                />
                <span className="absolute top-1 right-1 text-[8px] text-gray-600 uppercase">Editable</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Mode */}
      {uploadMode === 'upload' && (
        <div className="relative">
          <input
            type="file"
            accept="image/*"
            multiple={multiple}
            onChange={handleFileChange}
            disabled={uploading || (!multiple && previewUrls.length > 0)}
            className="hidden"
            id={`file-upload-${type}-${label}`}
          />
          <label
            htmlFor={`file-upload-${type}-${label}`}
            className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-sm cursor-pointer hover:border-white/40 transition-colors ${
              uploading || (!multiple && previewUrls.length > 0) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {uploading ? (
              <>
                <Loader className="animate-spin text-gray-400 mb-2" size={24} />
                <span className="text-xs text-gray-400">Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="text-gray-400 mb-2" size={24} />
                <span className="text-xs text-gray-400 font-bold uppercase">
                  {multiple ? 'Click to upload images' : 'Click to upload image'}
                </span>
                <span className="text-[10px] text-gray-600 mt-1">
                  PNG, JPG, WEBP up to 5MB
                </span>
              </>
            )}
          </label>
        </div>
      )}

      {/* URL Mode */}
      {uploadMode === 'url' && (
        <div className="flex gap-2">
          <Input
            placeholder="https://example.com/image.jpg or Cloudinary URL"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleUrlSubmit())}
            className="text-xs"
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleUrlSubmit}
            disabled={!urlInput.trim()}
          >
            Add
          </Button>
        </div>
      )}

      {multiple && (
        <p className="text-[10px] text-gray-600">
          You can add multiple images. Maximum 5 images. Click on URLs to edit them directly.
        </p>
      )}
    </div>
  );
};

export default ImageUpload;