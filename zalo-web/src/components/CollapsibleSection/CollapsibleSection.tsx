import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./CollapsibleSection.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { IoMdArrowDropdown, IoMdArrowDropright } from "components/icons/icons";

const cx = classNames.bind(styles);

type CollapsibleSectionProps = {
  title: string;
  children: React.ReactNode;
};

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  children,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);

  return (
    <div className={cx("collapsible-section")}>
      <div className={cx("section-header")} onClick={() => setIsOpen(!isOpen)}>
        <p>{title}</p>
        <span className={"open"}>
          <IconWrapper
            icon={isOpen ? IoMdArrowDropdown : IoMdArrowDropright}
            color={"#5a6981"}
            size={22}
          />
        </span>
      </div>
      {isOpen && <div className={cx("section-content")}>{children}</div>}
    </div>
  );
};

export default CollapsibleSection;
