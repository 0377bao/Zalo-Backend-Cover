import { CartMessageItemProps } from "components/CartMessage/CartMessageItem";
import {
  AiFillMessage,
  AiOutlineMessage,
  GoDatabase,
  IoCheckbox,
  IoCheckboxOutline,
  IoSettings,
  IoSettingsOutline,
  MdOutlineCloudDone,
  MdOutlineCloudQueue,
  MdOutlineLanguage,
  PiToolbox,
  PiToolboxFill,
  RiContactsBook3Fill,
  RiContactsBook3Line,
  TbMessageCircleQuestion,
} from "components/icons/icons";

export const cartMessages: CartMessageItemProps[] = [
  {
    id: "1",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/6/b/3/4/3/120/4f6d5874590954d04842fc06927faacf.jpg",
    name: "Thúy Kiều",
    content: "You: Ok",
    time: "1 minute",
    count: 5,
  },
  {
    id: "2",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/0/4/0/8/3/120/25ca4267ecd8fe6e7fed7e0988ddd116.jpg",
    name: "Trọng Đạt",
    content: "You: Let's meet tomorrow",
    time: "2 hours",
    count: 3,
  },
  {
    id: "3",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/2/5/7/0/10/120/b5e5409ae95a9b52cf374927ed73f2f9.jpg",
    name: "Bủ Ngao",
    content: "You: Sure, see you then!",
    time: "3 hours",
    count: 10,
  },
  {
    id: "4",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/3/0/2/0/4/120/66e5ef82d7f4439ddd274aa8b4d84206.jpg",
    name: "Mạnh Hiếu",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 1,
  },
  {
    id: "5",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 0,
  },
  {
    id: "6",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 0,
  },
  {
    id: "7",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 0,
  },
  {
    id: "8",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 0,
  },
  {
    id: "9",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 0,
  },
  {
    id: "10",
    imgUrl:
      "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 10,
  },
];

export const menuBottom = [
  {
    id: 4,
    icon: MdOutlineCloudDone,
    activeIcon: MdOutlineCloudDone,
    text: "Zalo Cloud",
  },
  {
    id: 5,
    icon: MdOutlineCloudQueue,
    activeIcon: MdOutlineCloudQueue,
    text: "My Cloud",
  },
  { id: 6, icon: PiToolbox, activeIcon: PiToolboxFill, text: "Tools" },
  {
    id: 7,
    icon: IoSettingsOutline,
    activeIcon: IoSettings,
    text: "Settings",
  },
];

export const menuTop = [
  {
    id: 1,
    to: "/",
    icon: AiOutlineMessage,
    activeIcon: AiFillMessage,
    text: "Messages",
  },
  {
    id: 2,
    to: "/contacts",
    icon: RiContactsBook3Line,
    activeIcon: RiContactsBook3Fill,
    text: "Contacts",
  },
  {
    id: 3,
    to: "/todo",
    icon: IoCheckboxOutline,
    activeIcon: IoCheckbox,
    text: "To-Do",
  },
];

export const submenuSettingItems = [
  {
    id: 1,
    text: "Data",
    icon: GoDatabase,
    position: "position1",
    options: ["Manage Files"],
  },
  {
    id: 2,
    text: "Language",
    icon: MdOutlineLanguage,
    position: "position2",
    options: ["Tiếng Việt", "English"],
  },
  {
    id: 3,
    text: "Help",
    icon: TbMessageCircleQuestion,
    position: "position3",
    options: ["Version", "Help Center", "Send logs file to Zalo"],
  },
];

export const sharedMedia = [
  {
    id: 1,
    title: "Photos/Videos",
    children: [
      {
        id: 1,
        urlImg:
          "https://s120-ava-talk.zadn.vn/6/b/3/4/3/120/4f6d5874590954d04842fc06927faacf.jpg",
      },
      {
        id: 2,
        urlImg:
          "https://s120-ava-talk.zadn.vn/0/4/0/8/3/120/25ca4267ecd8fe6e7fed7e0988ddd116.jpg",
      },
    ],
  },
  {
    id: 2,
    title: "File",
    children: [],
  },
  {
    id: 3,
    title: "Link",
    children: [],
  },
  {
    id: 4,
    title: "Privacy Settings",
    children: [],
  },
];
