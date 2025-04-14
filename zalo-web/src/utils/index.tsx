const days: number[] = Array.from({ length: 31 }, (_, i) => i + 1);

const months: number[] = Array.from({ length: 12 }, (_, i) => i + 1);

const years: number[] = Array.from({ length: 100 }, (_, i) => 2011 - i);

function formatDateToDDMMYYYY(isoDateString: string): string {
  const date = new Date(isoDateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

// tính thời gian hiển thị
function calculateTimeDifference(inputTime: string): string {
  const currentTime = new Date(); // Lấy thời gian hiện tại
  const inputTimeDate = new Date(inputTime); // Chuyển thời gian đầu vào thành đối tượng Date

  const timeDifference = currentTime.getTime() - inputTimeDate.getTime(); // Tính chênh lệch thời gian tính bằng mili giây

  const hoursDifference = timeDifference / (1000 * 60 * 60); // Chuyển đổi mili giây thành giờ
  const minutesDifference = timeDifference / (1000 * 60); // Chuyển đổi mili giây thành phút

  if (hoursDifference < 1) {
    // Nếu dưới 1 giờ, trả về số phút đã qua
    return `${Math.floor(minutesDifference)} minutes ago`;
  } else if (hoursDifference < 24) {
    // Nếu dưới 24 giờ, trả về số giờ đã qua
    return `${Math.floor(hoursDifference)} hours ago`;
  } else {
    // Nếu hơn 24 giờ, trả về ngày tháng
    const daysDifference = Math.floor(hoursDifference / 24); // Tính số ngày đã qua
    const formattedDate = inputTimeDate.toLocaleDateString(); // Định dạng ngày tháng
    return `${formattedDate}`;
  }
}

// lấy 2 chữ đầu của tên
const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

export {
  days,
  months,
  years,
  formatDateToDDMMYYYY,
  calculateTimeDifference,
  getInitials,
};
