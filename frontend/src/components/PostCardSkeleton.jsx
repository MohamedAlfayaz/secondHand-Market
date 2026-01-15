const PostCardSkeleton = () => {
  return (
    <div className="animate-pulse bg-white rounded-xl shadow overflow-hidden">
      <div className="h-44 bg-gray-200" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  );
};

export default PostCardSkeleton;
