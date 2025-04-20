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
  const currentTime = new Date();
  const inputTimeDate = new Date(inputTime);

  const timeDifference = currentTime.getTime() - inputTimeDate.getTime();

  const hoursDifference = timeDifference / (1000 * 60 * 60); 
  const minutesDifference = timeDifference / (1000 * 60);

  if (hoursDifference < 1) {
    // Nếu dưới 1 giờ, trả về số phút đã qua
    return `${Math.floor(minutesDifference)} phút`;
  } else if (hoursDifference < 24) {
    // Nếu dưới 24 giờ, trả về số giờ đã qua
    return `${Math.floor(hoursDifference)} giờ`;
  } else {
    // Nếu hơn 24 giờ, trả về ngày tháng
    const daysDifference = Math.floor(hoursDifference / 24);
    const formattedDate = inputTimeDate.toLocaleDateString(); 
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
