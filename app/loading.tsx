import Image from "next/image";

const Loading = () => {
    return (
        <div className="h-full flex flex-col items-center justify-center">
            <Image
                src="/logo.png"
                alt="Logo"
                width={120}
                height={120}
                className="animate-pulse duration-700"
            />
            <p className="text-muted-foreground mt-4">
                Loading...
            </p>
        </div>
    );
}

export default Loading;
