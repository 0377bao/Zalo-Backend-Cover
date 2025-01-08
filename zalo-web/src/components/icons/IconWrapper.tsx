type IconProps = {
    icon: React.ComponentType<any>;
    size?: number;
    color?: string;
};

function IconWrapper({ icon: Icon, size = 26, color = "white" }: IconProps) {
    return <Icon size={size} color={color} />;
}

export default IconWrapper;