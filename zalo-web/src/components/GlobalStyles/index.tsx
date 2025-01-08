import './GlobalStyles.scss';

type GlobalStylesProps = {
    children: React.ReactNode;
};

function GlobalStyles({ children } : GlobalStylesProps) {
    return <>{children}</>;     // Trả về children dưới dạng JSX
}

export default GlobalStyles;
