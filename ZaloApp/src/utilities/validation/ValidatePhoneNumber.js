const ValidatePhoneNumber = (phoneNumber) => {
  if (phoneNumber.length > 11 || phoneNumber.length < 10)
    return "Chỉ chấp nhận số điện thoại có 10 hoặc 11 chữ số";
  else {
    const regex = /^(03|07|08|09)\d{8,9}$/;
    if (regex.test(phoneNumber)) return "success";
    else return "failed";
  }
};

export default ValidatePhoneNumber;
