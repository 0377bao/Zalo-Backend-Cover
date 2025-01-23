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
            Welcome to <b>Zalo PC</b>!
          </p>
          <span>
            Explore the best features to support your work and allow you to chat
            with your friends and family. All are optimized for your computer!
          </span>
        </div>

        <div
          id="carouselOnboard"
          className={cx("carousel", "slide", "h-100", "custom-carousel")}
          // data-bs-ride="carousel" // tự động chạy carousel
          data-bs-interval="5000" // chuyển slide sau mỗi 3 giây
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
              <div className={cx("carousel-caption d-none d-md-block", "custom-caption")}>
                <p>New! Introducing Dark Mode!</p>
                <span>
                  Try the new <b>Dark Mode</b> to reduce glare and give your eyes a break
                </span> <br />
                <button className={cx("custom-btn")}>Try now</button>
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/zbiz_onboard_en_3x.46e6cd5b2135a6a378806483fa3ec491.png"
                className={cx("d-block")}
                alt="second-slide"
              />
              <div className={cx("carousel-caption d-none d-md-block", "custom-caption")}>
                <p>Boost your business with zBusiness Pro</p>
                <span>
                  Get professional with <b>Business label</b> and <b>Business tools,</b> unlocking potential to each more customers on Zalo
                </span> <br />
                <button className={cx("custom-btn")}>Learn more</button>
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/quick-message-onboard.3950179c175f636e91e3169b65d1b3e2.png"
                className={cx("d-block")}
                alt="third-slide"
              />
              <div className={cx("carousel-caption d-none d-md-block", "custom-caption")}>
                <p>Message more, work less</p>
                <span>
                  Use <b>Quick Messages</b> to save common message and respond faster in any conversation
                </span> <br />
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/inapp-welcome-screen-04.1e316ea11f2bfc688dd4edadb29b9750.png"
                className={cx("d-block")}
                alt="third-slide"
              />
              <div className={cx("carousel-caption d-none d-md-block", "custom-caption")}>
                <p>Stay connected work on any device</p>
                <span>
                  With advanced synchoronization
                </span> <br />
              </div>
            </div>
            <div className={cx("carousel-item", "custom-item")}>
              <img
                src="https://chat.zalo.me/assets/inapp-welcome-screen-03.ba238595e7a8186393b3f47805a025eb.png"
                className={cx("d-block")}
                alt="third-slide"
              />
              <div className={cx("carousel-caption d-none d-md-block", "custom-caption")}>
                <p>Heavy files to send?</p>
                <span>
                  Let Zalo PC deal with it!
                </span> <br />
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
