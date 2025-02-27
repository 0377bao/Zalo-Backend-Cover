export const convertTitleOptionTagFriend = (title) => {
  if (title === "Tất cả bạn bè") return "AllFriend";
  else if (title === "Mình tôi") return "OnlyMe";
  else if (title === "Bạn bè ngoại trừ") return "ExceptionFriend";
};
