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
import { ChatItemCard } from "features/cartMessage/cartMessageSlice";

export type UserProp = {
  userID?: number;
  name?: string;
  dob: string;
  gender?: boolean;
  avatar: string;
  background?: string;
  bio?: string;
  phone?: string;
};

export type CartMessageItemProps = {
  chatCard: ChatItemCard;
  onClick?: () => void;
};

export type Member = {
  userID?: number;
  name?: string;
  avatar?: string;
  phone?: string;
};

export type ChatItem = {
  background?: string;
  avatar?: string;
  member: Member[];
  updateAt: string;
  createAt: string;
  nameChat: string;
  chatID: string;
  memberWaitApproval: Member[];
  typeChat: string;
  type: string;
  isDelete: boolean;
  timeJoinChat: string;
  timeLastRead: string;
  isHidden: boolean;
  isPin: boolean;
  phone: string;
  listMessage: MessageItem[];
  listMessagePin: MessageItem[];
  phoneLeader?: string;
};
export type MessageItem = {
  content: string;
  replyMessageID?: ReplyMessageID;
  isPinned: boolean;
  messageID?: string;
  isMessageRevoke: boolean;
  chatID: string;
  time: string;
  phoneMemberDelete?: string[];
  phoneMemberReact?: Member[];
  phoneSender: Member;
  type: string;
};
export type ReplyMessageID = {
  content: string;
  messageID: string;
  isMessageRevoke: boolean;
  time: string;
  type: string;
};
export type DataNotFriend = {
  nameChat: string;
  avata: string;
};
// export const cartMessages: CartMessageItemProps[] = [
//   {
//     id: "1",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/6/b/3/4/3/120/4f6d5874590954d04842fc06927faacf.jpg",
//     name: "Thúy Kiều",
//     content: "You: Ok",
//     time: "1 minute",
//     count: 5,
//   },
//   {
//     id: "2",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/0/4/0/8/3/120/25ca4267ecd8fe6e7fed7e0988ddd116.jpg",
//     name: "Trọng Đạt",
//     content: "You: Let's meet tomorrow",
//     time: "2 hours",
//     count: 3,
//   },
//   {
//     id: "3",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/2/5/7/0/10/120/b5e5409ae95a9b52cf374927ed73f2f9.jpg",
//     name: "Bủ Ngao",
//     content: "You: Sure, see you then!",
//     time: "3 hours",
//     count: 10,
//   },
//   {
//     id: "4",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/3/0/2/0/4/120/66e5ef82d7f4439ddd274aa8b4d84206.jpg",
//     name: "Mạnh Hiếu",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 1,
//   },
//   {
//     id: "5",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
//     name: "Đồng Mạnh Dũng",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 0,
//   },
//   {
//     id: "6",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
//     name: "Đồng Mạnh Dũng",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 0,
//   },
//   {
//     id: "7",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
//     name: "Đồng Mạnh Dũng",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 10,
//   },
//   {
//     id: "8",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
//     name: "Đồng Mạnh Dũng",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 0,
//   },
//   {
//     id: "9",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
//     name: "Đồng Mạnh Dũng",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 0,
//   },
//   {
//     id: "10",
//     imgUrl:
//       "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
//     name: "Đồng Mạnh Dũng",
//     content: "You: I'm on my way",
//     time: "4 hours",
//     count: 0,
//   },
//];

type Photo = {
  id: number;
  urlImg: string;
};

type FileItem = {
  id: number;
  file: string;
  capacity: string;
  date: string;
};

type LinkItem = {
  id: number;
  title: string;
  link: string;
  date: string;
};

type MediaItem = {
  id: number;
  title: string;
  children: (Photo | FileItem | LinkItem)[];
};

export const sharedMedia: MediaItem[] = [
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
      {
        id: 3,
        urlImg:
          "https://s120-ava-talk.zadn.vn/2/5/7/0/10/120/b5e5409ae95a9b52cf374927ed73f2f9.jpg",
      },
      {
        id: 4,
        urlImg:
          "https://s120-ava-talk.zadn.vn/3/0/2/0/4/120/66e5ef82d7f4439ddd274aa8b4d84206.jpg",
      },
      {
        id: 5,
        urlImg:
          "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
      },
    ],
  },
  {
    id: 2,
    title: "File",
    children: [
      {
        id: 1,
        file: "file1.doc",
        capacity: "1.2 MB",
        date: "Today",
      },
      {
        id: 2,
        file: "file2.doc",
        capacity: "2.3 MB",
        date: "Yesterday",
      },
    ],
  },
  {
    id: 3,
    title: "Link",
    children: [
      {
        id: 1,
        title: "link1wwwwwwwwwwwwwwwwwwwwwwwwww",
        link: "https://www.google.com",
        date: "Today",
      },
      {
        id: 2,
        title: "link2",
        link: "https://www.facebook.com",
        date: "Yesterday",
      },
    ],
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
    to: "/home",
    icon: AiOutlineMessage,
    activeIcon: AiFillMessage,
    text: "Messages",
  },
  {
    id: 2,
    to: "/home/contact",
    icon: RiContactsBook3Line,
    activeIcon: RiContactsBook3Fill,
    text: "Contacts",
  },
  {
    id: 3,
    to: "/home/todo",
    icon: IoCheckboxOutline,
    activeIcon: IoCheckbox,
    text: "To-Do",
  },
];

export const submenuSettingItems = [
  {
    id: 1,
    text: "Dữ liệu",
    icon: GoDatabase,
    position: "position1",
    options: ["Quản lý File"],
  },
  {
    id: 2,
    text: "Ngôn ngữ",
    icon: MdOutlineLanguage,
    position: "position2",
    options: ["Tiếng Việt", "English"],
  },
  {
    id: 3,
    text: "Hỗ trợ",
    icon: TbMessageCircleQuestion,
    position: "position3",
    options: ["Thông tin phiên bản", "Liên hệ", "Gửi file log tới Zalo"],
  },
];
