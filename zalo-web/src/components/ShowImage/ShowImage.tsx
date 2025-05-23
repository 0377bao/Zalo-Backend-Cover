import classNames from "classnames/bind";
import styles from "./ShowImage.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose } from "../icons/icons";

const cx = classNames.bind(styles);

type ShowImageProps = {
  urlImage?: string;
  isOpen: boolean;
  onClose: () => void;
};

function ShowImage({ urlImage, isOpen, onClose }: ShowImageProps) {
  return (
    <div className={cx("show-image")}>
      <div className={cx("modal-content")}>
        <button onClick={onClose} className={cx("icon-btn")}>
          <IconWrapper icon={AiOutlineClose} size={20} color="#fff" />
        </button>
        <img
          src={urlImage}
          alt="Placeholder"
          style={{
            height: "90%",
            objectFit: "contain",
          }}
        />
      </div>
    </div>
  );
}

export default ShowImage;
