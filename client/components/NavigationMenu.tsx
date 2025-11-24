import Link from "next/link";
import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const categories = [
    { name: "Apparel" },
    { name: "Footwear" },
    { name: "Accessories" },
    { name: "Stationery" },
];

const MainNavigation = () => {
    return (
        <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList>
                {/*<NavigationMenuItem>*/}
                {/*    <Link*/}
                {/*        href="/"*/}
                {/*        className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-[hsl(36,71%,61%)] hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50"*/}
                {/*    >*/}
                {/*        Home*/}
                {/*    </Link>*/}
                {/*</NavigationMenuItem>*/}

                {categories.map((category) => (
                    <NavigationMenuItem key={category.name}>
                        <Link
                            href={`/category/${category.name.toLowerCase()}`}
                            className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-[hsl(36,71%,61%)] hover:text-white focus:bg-[hsl(36,71%,61%)] focus:text-black focus:outline-none disabled:pointer-events-none disabled:opacity-50"
                        >
                            {category.name}
                        </Link>

                    </NavigationMenuItem>
                ))}
            </NavigationMenuList>
        </NavigationMenu>
    );
};

export default MainNavigation;
