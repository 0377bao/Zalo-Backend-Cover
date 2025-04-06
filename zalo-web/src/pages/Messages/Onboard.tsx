import classNames from "classnames/bind";
import styles from "./Onboard.module.scss";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import IconWrapper from "components/icons/IconWrapper";
import { MdArrowBackIosNew, MdArrowForwardIos } from "components/icons/icons";

const cx = classNames.bind(styles);

function Onboard() {
  return (
    <div className={cx("onboard-container")}>
      <div className={cx("onboard-content")}>
        <div className={cx("onboard-header")}>
          <p>
            Chào mừng đến với <b>Zalo PC</b>!
          </p>
          <span>
            Khám phá những tiện ích hỗ trợ làm việc và trò chuyện cùng người
            thân, bạn bè được tối ưu hoá cho máy tính của bạn.
          </span>
        </div>

        <div
          id="carouselOnboard"
          className={cx("carousel", "slide", "h-100", "custom-carousel")}
          data-bs-ride="carousel" // tự động chạy carousel
          data-bs-interval="5000" // chuyển slide sau mỗi 5 giây
        >
          <div className={cx("carousel-indicators", "custom-indicators")}>
            <button
              type="button"
              data-bs-target="#carouselOnboard"
              data-bs-slide-to="0"
              className={cx("active", "btn-carousel-indicators")}
              aria-current="true"
              aria-label="Slide 1"
            ></button>
            <button
              type="button"
              className={cx("btn-carousel-indicators")}
              data-bs-target="#carouselOnboard"
              data-bs-slide-to="1"
              aria-label="Slide 2"
            ></button>
            <button
              type="button"
              className={cx("btn-carousel-indicators")}
              data-bs-target="#carouselOnboard"
              data-bs-slide-to="2"
              aria-label="Slide 3"
            ></button>
            <button
              type="button"
              className={cx("btn-carousel-indicators")}
              data-bs-target="#carouselOnboard"
              data-bs-slide-to="3"
              aria-label="Slide 4"
            ></button>
            <button
              type="button"
              className={cx("btn-carousel-indicators")}
              data-bs-target="#carouselOnboard"
              data-bs-slide-to="4"
              aria-label="Slide 5"
            ></button>
          </div>

          <div className={cx("carousel-inner", "custom-inner")}>
            <div className={cx("carousel-item", "active", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/inapp-welcome-screen-06-darkmode.336078e876ae12bf42474586745397f0.png"
                className={cx("d-block")}
                alt="first-slide"
              />
              <div
                className={cx(
                  "carousel-caption d-none d-md-block",
                  "custom-caption"
                )}
              >
                <p>Giao diện Dark Mode!</p>
                <span>
                  Thư giãn và bảo vệ mắt với chế độ <b>giao diện tối</b> mới
                  trên Zalo PC
                </span>{" "}
                <br />
                <button className={cx("custom-btn")}>Thử ngay</button>
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/zbiz_onboard_en_3x.46e6cd5b2135a6a378806483fa3ec491.png"
                className={cx("d-block")}
                alt="second-slide"
              />
              <div
                className={cx(
                  "carousel-caption d-none d-md-block",
                  "custom-caption"
                )}
              >
                <p>Kinh doanh hiệu quả với zBusiness Pro</p>
                <span>
                  Bán hàng chuyên nghiệp với <b>nhãn Business </b> và{" "}
                  <b>Bộ công cụ Business</b> mở khóa tiềm năng{" "}
                  <b>tiếp cận khách hàng</b> trên Zalo
                </span>{" "}
                <br />
                <button className={cx("custom-btn")}>Tìm hiểu thêm</button>
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/quick-message-onboard.3950179c175f636e91e3169b65d1b3e2.png"
                className={cx("d-block")}
                alt="third-slide"
              />
              <div
                className={cx(
                  "carousel-caption d-none d-md-block",
                  "custom-caption"
                )}
              >
                <p>Nhắn tin nhiều hơn, soạn thảo ít hơn</p>
                <span>
                  Sử dụng <b>Tin Nhắn Nhanh</b> để lưu sẵn các tin nhắn thường
                  dùng và gửi nhanh trong hội thoại bất kỳ.
                </span>{" "}
                <br />
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/inapp-welcome-screen-04.1e316ea11f2bfc688dd4edadb29b9750.png"
                className={cx("d-block")}
                alt="third-slide"
              />
              <div
                className={cx(
                  "carousel-caption d-none d-md-block",
                  "custom-caption"
                )}
              >
                <p>Trải nghiệm xuyên suốt</p>
                <span>
                  Kết nối và giải quyết công việc trên mọi thiết bị với dữ liệu
                  luôn được đồng bộ
                </span>{" "}
                <br />
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/inapp-welcome-screen-03.ba238595e7a8186393b3f47805a025eb.png"
                className={cx("d-block")}
                alt="third-slide"
              />
              <div
                className={cx(
                  "carousel-caption d-none d-md-block",
                  "custom-caption"
                )}
              >
                <p>Gửi file nặng?</p>
                <span>Đã có Zalo PC "xử" hết!</span> <br />
              </div>
            </div>
          </div>

          <button
            className={cx("carousel-control-prev")}
            type="button"
            data-bs-target="#carouselOnboard"
            data-bs-slide="prev"
          >
            <IconWrapper icon={MdArrowBackIosNew} size={24} color="#005AE0" />
          </button>
          <button
            className={cx("carousel-control-next")}
            type="button"
            data-bs-target="#carouselOnboard"
            data-bs-slide="next"
          >
            <IconWrapper icon={MdArrowForwardIos} size={24} color="#005AE0" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Onboard;
