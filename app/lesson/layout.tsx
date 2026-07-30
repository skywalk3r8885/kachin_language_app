type Props = {
  children: React.ReactNode;
};

/**
 * Lessons run full-screen with no sidebar — the only way out is the exit
 * button, which asks for confirmation first.
 */
const LessonLayout = ({ children }: Props) => {
  return <div className="flex h-full flex-col">{children}</div>;
};

export default LessonLayout;
